package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/sms"
	"github.com/google/uuid"
)

const (
	accessTokenDuration  = 15 * time.Minute
	refreshTokenDuration = 3.5 * 24 * time.Hour
	resetCodeTTL         = 10 * time.Minute
	resetCodeLength      = 6
)

type Service struct {
	DB               *sql.DB
	Repo             Repository
	store            *PostgresAuthRepository
	MessagingService *sms.MessagingService
}

func NewAuthService(db *sql.DB, repo *PostgresAuthRepository, smsService *sms.MessagingService) *Service {
	return &Service{
		DB:               db,
		Repo:             repo,
		store:            repo,
		MessagingService: smsService,
	}
}

func (s *Service) Register(req RegisterRequest) (*RegisterResponse, error) {
	plainPassword, err := GeneratePassword(12)
	if err != nil {
		return nil, fmt.Errorf("generating password: %w", err)
	}

	hashedPassword, err := HashPassword(plainPassword)
	if err != nil {
		return nil, fmt.Errorf("hashing password: %w", err)
	}

	tx, err := s.DB.Begin()
	if err != nil {
		return nil, err
	}
	defer func() {
		if err != nil {
			_ = tx.Rollback()
		}
	}()

	staffID, err := s.Repo.CreateStaff(tx, req.Name, req.Phone)
	if err != nil {
		return nil, fmt.Errorf("creating staff: %w", err)
	}

	if err = s.Repo.CreateAuth(tx, staffID, req.RoleID, req.Username, hashedPassword); err != nil {
		return nil, fmt.Errorf("creating auth: %w", err)
	}

	if err = tx.Commit(); err != nil {
		return nil, err
	}

	return &RegisterResponse{
		StaffID:           staffID,
		Username:          req.Username,
		GeneratedPassword: plainPassword,
	}, nil
}

func (s *Service) Login(req LoginRequest, ip, ua string) (*LoginResponse, string, error) {
	record, err := s.store.getAuthRecordByUsernameOrPhone(req.Login)
	if err != nil {
		s.Repo.RecordLoginHistory(nil, ip, ua, false, "invalid username or phone")
		return nil, "", errors.New("invalid credentials")
	}

	if !record.IsActive {
		s.Repo.RecordLoginHistory(&record.ID, ip, ua, false, "account inactive")
		return nil, "", errors.New("account is inactive")
	}

	if !checkPassword(req.Password, record.Password) {
		s.Repo.RecordLoginHistory(&record.ID, ip, ua, false, "wrong password")
		return nil, "", errors.New("invalid credentials")
	}

	rawAccess, err := generateToken(32)
	if err != nil {
		return nil, "", err
	}
	rawRefresh, err := generateToken(32)
	if err != nil {
		return nil, "", err
	}

	now := time.Now()
	if err = s.Repo.StoreTokens(
		record.ID,
		hashToken(rawAccess), hashToken(rawRefresh),
		ip, ua,
		now.Add(accessTokenDuration),
		now.Add(refreshTokenDuration),
	); err != nil {
		return nil, "", fmt.Errorf("storing tokens: %w", err)
	}

	_ = s.Repo.UpdateLastLogin(record.ID, ip)
	s.Repo.RecordLoginHistory(&record.ID, ip, ua, true, "")

	return &LoginResponse{
		AccessToken:        rawAccess,
		MustChangePassword: record.MustChangePassword,
	}, rawRefresh, nil
}

func (s *Service) Logout(ctx context.Context, authID uuid.UUID) error {
	return database.WithTransactionContext(ctx, s.DB, func(tx *sql.Tx) error {
		if err := s.Repo.BlacklistAllTokens(tx, authID, "logout"); err != nil {
			return fmt.Errorf("blacklisting tokens: %w", err)
		}
		if err := s.Repo.DeleteAllTokens(tx, authID); err != nil {
			return fmt.Errorf("deleting tokens: %w", err)
		}
		return nil
	})
}

func (s *Service) ChangePassword(ctx context.Context, authID uuid.UUID, req ChangePasswordRequest) error {
	record, err := s.store.getAuthRecordByID(authID)
	if err != nil {
		return errors.New("auth not found")
	}

	if !checkPassword(req.OldPassword, record.Password) {
		return errors.New("current password is incorrect")
	}

	hashed, err := HashPassword(req.NewPassword)
	if err != nil {
		return err
	}

	return database.WithTransactionContext(ctx, s.DB, func(tx *sql.Tx) error {
		if err := s.Repo.UpdatePassword(tx, authID, hashed); err != nil {
			return err
		}
		if err := s.Repo.BlacklistAllTokens(tx, authID, "password_change"); err != nil {
			return err
		}
		return s.Repo.DeleteAllTokens(tx, authID)
	})
}

func (s *Service) RefreshToken(rawRefresh, ip, ua string) (string, error) {
	tokenHash := hashToken(rawRefresh)

	blacklisted, err := s.Repo.IsTokenBlacklisted(tokenHash)
	if err != nil || blacklisted {
		return "", errors.New("token revoked")
	}

	var authID uuid.UUID
	if err = s.DB.QueryRow(`
		SELECT auth_id FROM auth_tokens
		WHERE token_hash = $1 AND token_type = 'refresh' AND expires_at > NOW()
	`, tokenHash).Scan(&authID); err != nil {
		return "", errors.New("invalid or expired refresh token")
	}

	rawAccess, err := generateToken(32)
	if err != nil {
		return "", err
	}

	_, err = s.DB.Exec(`
		INSERT INTO auth_tokens (auth_id, token_hash, token_type, ip_address, user_agent, expires_at)
		VALUES ($1, $2, 'access', $3, $4, $5)
	`, authID, hashToken(rawAccess), ip, ua, time.Now().Add(accessTokenDuration))
	if err != nil {
		return "", fmt.Errorf("storing new access token: %w", err)
	}

	return rawAccess, nil
}

func (s *Service) RequestPasswordReset(phone, ip string) error {
	auth, err := s.store.getAuthRecordByUsernameOrPhone(phone)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil
		}
		return fmt.Errorf("lookup failed: %w", err)
	}

	if !auth.IsActive {
		return nil
	}

	code, codeHash, err := generateResetCode()
	if err != nil {
		return fmt.Errorf("failed to generate code: %w", err)
	}

	if err := s.Repo.CreatePasswordResetCode(auth.ID, codeHash, time.Now().Add(resetCodeTTL)); err != nil {
		return fmt.Errorf("failed to store reset code: %w", err)
	}

	message := fmt.Sprintf(
		"Your Choice Shipping password reset code is: %s. Valid for 10 minutes. Do not share this code.",
		code,
	)
	if err := s.MessagingService.SendMessage(context.Background(), sms.SMS{
		Mobile:  phone,
		Message: message,
	}); err != nil {
		return fmt.Errorf("failed to send reset code: %w", err)
	}

	s.Repo.RecordLoginHistory(&auth.ID, ip, "", false, "password reset requested")
	return nil
}

func (s *Service) VerifyResetCode(phone, code, ip string) error {
	auth, err := s.store.getAuthRecordByUsernameOrPhone(phone)
	if err != nil {
		return errors.New("invalid request")
	}

	resetCode, err := s.Repo.GetValidResetCode(auth.ID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errors.New("no valid reset code found — request a new one")
		}
		return fmt.Errorf("failed to fetch reset code: %w", err)
	}

	if resetCode.UsedAt != nil {
		return errors.New("reset code has already been used")
	}

	if hashCode(code) != resetCode.CodeHash {
		s.Repo.RecordLoginHistory(&auth.ID, ip, "", false, "invalid reset code submitted")
		return errors.New("invalid reset code")
	}

	if err := s.Repo.MarkResetCodeVerified(resetCode.ID); err != nil {
		return fmt.Errorf("failed to mark code as verified: %w", err)
	}

	s.Repo.RecordLoginHistory(&auth.ID, ip, "", true, "reset code verified")
	return nil
}

func (s *Service) ResetPassword(phone, newPassword, ip string) error {
	auth, err := s.store.getAuthRecordByUsernameOrPhone(phone)
	if err != nil {
		return errors.New("invalid request")
	}

	resetCode, err := s.Repo.GetVerifiedResetCode(auth.ID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errors.New("no verified reset code found — verify your code first")
		}
		return fmt.Errorf("failed to fetch reset code: %w", err)
	}

	hashedPassword, err := HashPassword(newPassword)
	if err != nil {
		return fmt.Errorf("failed to hash password: %w", err)
	}

	err = withTransaction(s.DB, func(tx *sql.Tx) error {
		if err := s.Repo.UpdatePassword(tx, auth.ID, hashedPassword); err != nil {
			return err
		}
		if err := s.Repo.MarkResetCodeUsed(resetCode.ID); err != nil {
			return err
		}
		return s.Repo.BlacklistAllTokens(tx, auth.ID, "password reset")
	})
	if err != nil {
		return fmt.Errorf("failed to complete password reset: %w", err)
	}

	s.Repo.RecordLoginHistory(&auth.ID, ip, "", true, "password reset successful")
	return nil
}

func generateResetCode() (plain, hashed string, err error) {
	b := make([]byte, 3)
	if _, err = rand.Read(b); err != nil {
		return
	}
	code := fmt.Sprintf("%06d", int(b[0])<<16|int(b[1])<<8|int(b[2]))
	code = code[:resetCodeLength]
	return code, hashCode(code), nil
}

func hashCode(code string) string {
	h := sha256.Sum256([]byte(code))
	return fmt.Sprintf("%x", h)
}

func withTransaction(db *sql.DB, fn func(tx *sql.Tx) error) error {
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	if err := fn(tx); err != nil {
		_ = tx.Rollback()
		return err
	}
	return tx.Commit()
}
