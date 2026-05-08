package auth

import (
	"database/sql"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type Staff struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	Phone     string    `json:"phone"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type Auth struct {
	ID                 uuid.UUID  `json:"id"`
	StaffID            string     `json:"staff_id"`
	RoleID             string     `json:"role_id"`
	Username           string     `json:"username"`
	IsActive           bool       `json:"is_active"`
	MustChangePassword bool       `json:"must_change_password"`
	LastLoginAt        *time.Time `json:"last_login_at"`
	LastLoginIP        *string    `json:"last_login_ip"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type authRecord struct {
	ID                 uuid.UUID
	StaffID            uuid.UUID
	RoleID             uuid.UUID
	Username           string
	Password           string
	IsActive           bool
	MustChangePassword bool
}

type RegisterRequest struct {
	Name     string    `json:"name"`
	Phone    string    `json:"phone"`
	Username string    `json:"username"`
	RoleID   uuid.UUID `json:"role_id"`
}

type RegisterResponse struct {
	StaffID           uuid.UUID `json:"staff_id"`
	Username          string    `json:"username"`
	GeneratedPassword string    `json:"generated_password"` // shown once
}

type LoginRequest struct {
	Login    string `json:"login"`
	Password string `json:"password"`
}

type LoginResponse struct {
	AccessToken        string `json:"access_token"`
	MustChangePassword bool   `json:"must_change_password"`
}

type ChangePasswordRequest struct {
	OldPassword string `json:"old_password"`
	NewPassword string `json:"new_password"`
}

type ResetPasswordRequest struct {
	Phone string `json:"phone"`
}

type VerifyResetCodeRequest struct {
	Phone       string `json:"phone"`
	Code        string `json:"code"`
	NewPassword string `json:"new_password"`
}

type PasswordResetCode struct {
	ID        uuid.UUID  `json:"id"`
	AuthID    uuid.UUID  `json:"auth_id"`
	Code      string     `json:"-"`
	CodeHash  string     `json:"-"`
	ExpiresAt time.Time  `json:"expires_at"`
	UsedAt    *time.Time `json:"used_at"`
	CreatedAt time.Time  `json:"created_at"`
}

type Repository interface {
	CreateStaff(tx *sql.Tx, name, phone string) (uuid.UUID, error)
	CreateAuth(tx *sql.Tx, staffID, roleID uuid.UUID, username, hashedPassword string) error
	GetAuthByUsernameOrPhone(login string) (*authRecord, error)
	GetAuthByID(id uuid.UUID) (*authRecord, error)
	UpdatePassword(tx *sql.Tx, authID uuid.UUID, hashedPassword string) error
	UpdateLastLogin(authID uuid.UUID, ip string) error
	StoreTokens(authID uuid.UUID, accessHash, refreshHash, ip, ua string, accessExpiry, refreshExpiry time.Time) error
	BlacklistAllTokens(tx *sql.Tx, authID uuid.UUID, reason string) error
	DeleteAllTokens(tx *sql.Tx, authID uuid.UUID) error
	IsTokenBlacklisted(tokenHash string) (bool, error)
	GetAuthIDByAccessToken(tokenHash string) (uuid.UUID, error)
	RecordLoginHistory(authID *uuid.UUID, ip, ua string, success bool, reason string)
	ListStaff(query query_params.QueryParams) ([]*Staff, int, error)
	ListAllStaff() ([]*Staff, error)
	CreatePasswordResetCode(authID uuid.UUID, codeHash string, expiresAt time.Time) error
	GetValidResetCode(authID uuid.UUID) (*PasswordResetCode, error)
	MarkResetCodeUsed(id uuid.UUID) error
	GetAuthByPhone(phone string) (*authRecord, error)
}
