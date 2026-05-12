package auth

import (
	"context"
	"database/sql"
	"encoding/json"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/google/uuid"
)

type PostgresAuthRepository struct {
	Database *sql.DB
}

func NewPostgresAuthRepository(db *sql.DB) *PostgresAuthRepository {
	return &PostgresAuthRepository{Database: db}
}

func (repo *PostgresAuthRepository) getAuthRecordByUsernameOrPhone(login string) (*authRecord, error) {
	r := &authRecord{}
	err := repo.Database.QueryRow(`
		SELECT
			a.id, a.staff_id, a.role_id, a.username, a.password,
			a.is_active, a.must_change_password
		FROM auth a
		JOIN staff s ON s.id = a.staff_id
		WHERE a.username = $1 OR s.phone = $1
		LIMIT 1
	`, login).Scan(
		&r.ID, &r.StaffID, &r.RoleID, &r.Username, &r.Password,
		&r.IsActive, &r.MustChangePassword,
	)
	if err != nil {
		return nil, err
	}
	return r, nil
}

func (repo *PostgresAuthRepository) getAuthRecordByID(id uuid.UUID) (*authRecord, error) {
	r := &authRecord{}
	err := repo.Database.QueryRow(`
		SELECT
			a.id, a.staff_id, a.role_id, a.username, a.password,
			a.is_active, a.must_change_password
		FROM auth a
		WHERE a.id = $1
	`, id).Scan(
		&r.ID, &r.StaffID, &r.RoleID, &r.Username, &r.Password,
		&r.IsActive, &r.MustChangePassword,
	)
	if err != nil {
		return nil, err
	}
	return r, nil
}

func (repo *PostgresAuthRepository) CreateStaff(tx *sql.Tx, name, phone string) (uuid.UUID, error) {
	var id uuid.UUID
	err := tx.QueryRow(`
		INSERT INTO staff (name, phone)
		VALUES ($1, $2)
		RETURNING id
	`, name, phone).Scan(&id)
	return id, err
}

func (repo *PostgresAuthRepository) CreateAuth(tx *sql.Tx, staffID, roleID uuid.UUID, username, hashedPassword string) error {
	_, err := tx.Exec(`
		INSERT INTO auth (staff_id, role_id, username, password)
		VALUES ($1, $2, $3, $4)
	`, staffID, roleID, username, hashedPassword)
	return err
}

func (repo *PostgresAuthRepository) ListUsernames() ([]string, error) {
	rows, err := repo.Database.Query(`SELECT username FROM auth ORDER BY username`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	usernames := []string{}
	for rows.Next() {
		var username string
		if err := rows.Scan(&username); err != nil {
			return nil, err
		}
		usernames = append(usernames, username)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return usernames, nil
}

func (repo *PostgresAuthRepository) GetAuthByUsernameOrPhone(login string) (*Info, error) {
	r := &Info{}
	var permissionsJSON []byte
	err := repo.Database.QueryRow(`
 		SELECT
			a.id, a.staff_id, a.role_id, r.name, a.username,
 			a.is_active, a.must_change_password,
 			COALESCE(
				JSON_AGG(DISTINCT p.table_name || ':' || p.action)
 				FILTER (WHERE p.id IS NOT NULL),
 				'[]'
 			) AS permissions
 		FROM auth a
 		JOIN staff s ON s.id = a.staff_id
		LEFT JOIN roles r ON r.id = a.role_id
 		LEFT JOIN role_permissions rp ON rp.role_id = a.role_id
 		LEFT JOIN permissions p ON p.id = rp.permission_id
 		WHERE a.username = $1 OR s.phone = $1
 		GROUP BY a.id, r.name
 		LIMIT 1
 	`, login).Scan(
		&r.ID, &r.StaffID, &r.RoleID, &r.RoleName, &r.Username,
		&r.IsActive, &r.MustChangePassword, &permissionsJSON,
	)
	if err != nil {
		return nil, err
	}
	if err := parsePermissionsJSON(permissionsJSON, &r.Permissions); err != nil {
		return nil, err
	}
	return r, nil
}

func (repo *PostgresAuthRepository) GetAuthByID(id uuid.UUID) (*Info, error) {
	r := &Info{}
	var permissionsJSON []byte
	err := repo.Database.QueryRow(`
 		SELECT
			a.id, a.staff_id, a.role_id, r.name, a.username,
 			a.is_active, a.must_change_password,
 			COALESCE(
				JSON_AGG(DISTINCT p.table_name || ':' || p.action)
 				FILTER (WHERE p.id IS NOT NULL),
 				'[]'
 			) AS permissions
 		FROM auth a
		LEFT JOIN roles r ON r.id = a.role_id
 		LEFT JOIN role_permissions rp ON rp.role_id = a.role_id
 		LEFT JOIN permissions p ON p.id = rp.permission_id
 		WHERE a.id = $1
 		GROUP BY a.id, r.name
 	`, id).Scan(
		&r.ID, &r.StaffID, &r.RoleID, &r.RoleName, &r.Username,
		&r.IsActive, &r.MustChangePassword, &permissionsJSON,
	)
	if err != nil {
		return nil, err
	}
	if err := parsePermissionsJSON(permissionsJSON, &r.Permissions); err != nil {
		return nil, err
	}
	return r, nil
}

func parsePermissionsJSON(data []byte, out *[]string) error {
	if len(data) == 0 {
		*out = []string{}
		return nil
	}
	return json.Unmarshal(data, out)
}

func (repo *PostgresAuthRepository) UpdatePassword(tx *sql.Tx, authID uuid.UUID, hashedPassword string) error {
	_, err := tx.Exec(`
		UPDATE auth
		SET password = $1, must_change_password = FALSE, updated_at = NOW()
		WHERE id = $2
	`, hashedPassword, authID)
	return err
}

func (repo *PostgresAuthRepository) UpdateLastLogin(authID uuid.UUID, ip string) error {
	_, err := repo.Database.Exec(`
		UPDATE auth
		SET last_login_at = NOW(), last_login_ip = $1, updated_at = NOW()
		WHERE id = $2
	`, ip, authID)
	return err
}

func (repo *PostgresAuthRepository) StoreTokens(
	authID uuid.UUID,
	accessHash, refreshHash string,
	ip, ua string,
	accessExpiry, refreshExpiry time.Time,
) error {
	_, err := repo.Database.Exec(`
		INSERT INTO auth_tokens (auth_id, token_hash, token_type, ip_address, user_agent, expires_at)
		VALUES
			($1, $2, 'access',  $3, $4, $5),
			($1, $6, 'refresh', $3, $4, $7)
	`, authID, accessHash, ip, ua, accessExpiry, refreshHash, refreshExpiry)
	return err
}

func (repo *PostgresAuthRepository) BlacklistAllTokens(tx *sql.Tx, authID uuid.UUID, reason string) error {
	_, err := tx.Exec(`
		INSERT INTO blacklisted_tokens (token_hash, auth_id, reason, expires_at)
		SELECT token_hash, auth_id, $1, expires_at
		FROM auth_tokens
		WHERE auth_id = $2 AND expires_at > NOW()
	`, reason, authID)
	return err
}

func (repo *PostgresAuthRepository) DeleteAllTokens(tx *sql.Tx, authID uuid.UUID) error {
	_, err := tx.Exec(`DELETE FROM auth_tokens WHERE auth_id = $1`, authID)
	return err
}

func (repo *PostgresAuthRepository) IsTokenBlacklisted(tokenHash string) (bool, error) {
	var exists bool
	err := repo.Database.QueryRow(`
		SELECT EXISTS(
			SELECT 1 FROM blacklisted_tokens
			WHERE token_hash = $1 AND expires_at > NOW()
		)
	`, tokenHash).Scan(&exists)
	return exists, err
}

func (repo *PostgresAuthRepository) GetAuthIDByAccessToken(tokenHash string) (uuid.UUID, error) {
	var authID uuid.UUID
	err := repo.Database.QueryRow(`
		SELECT auth_id FROM auth_tokens
		WHERE token_hash = $1 AND token_type = 'access' AND expires_at > NOW()
	`, tokenHash).Scan(&authID)
	return authID, err
}

func (repo *PostgresAuthRepository) RecordLoginHistory(authID *uuid.UUID, ip, ua string, success bool, reason string) {
	var reasonPtr *string
	if reason != "" {
		reasonPtr = &reason
	}
	_, _ = repo.Database.Exec(`
		INSERT INTO login_history (auth_id, ip_address, user_agent, success, failure_reason)
		VALUES ($1, $2, $3, $4, $5)
	`, authID, ip, ua, success, reasonPtr)
}

func (repo *PostgresAuthRepository) CreatePasswordResetCode(ctx context.Context, authID uuid.UUID, codeHash string, expiresAt time.Time) error {
	return database.ExecWithRowsAffectedContext(
		ctx,
		repo.Database,
		`INSERT INTO staff_password_reset_codes (auth_id, code_hash, expires_at) VALUES ($1, $2, $3)`,
		authID, codeHash, expiresAt,
	)
}

func (repo *PostgresAuthRepository) GetValidResetCode(authID uuid.UUID) (*PasswordResetCode, error) {
	code := &PasswordResetCode{}
	err := repo.Database.QueryRow(`
		SELECT id, auth_id, code_hash, expires_at, verified_at, used_at, created_at
		FROM staff_password_reset_codes
		WHERE auth_id = $1
		  AND used_at IS NULL
		  AND expires_at > NOW()
		ORDER BY created_at DESC
		LIMIT 1
	`, authID).Scan(
		&code.ID, &code.AuthID, &code.CodeHash,
		&code.ExpiresAt, &code.VerifiedAt, &code.UsedAt, &code.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return code, nil
}

func (repo *PostgresAuthRepository) GetVerifiedResetCode(authID uuid.UUID) (*PasswordResetCode, error) {
	code := &PasswordResetCode{}
	err := repo.Database.QueryRow(`
		SELECT id, auth_id, code_hash, expires_at, verified_at, used_at, created_at
		FROM staff_password_reset_codes
		WHERE auth_id = $1
		  AND used_at IS NULL
		  AND verified_at IS NOT NULL
		  AND expires_at > NOW()
		ORDER BY created_at DESC
		LIMIT 1
	`, authID).Scan(
		&code.ID, &code.AuthID, &code.CodeHash,
		&code.ExpiresAt, &code.VerifiedAt, &code.UsedAt, &code.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return code, nil
}

func (repo *PostgresAuthRepository) MarkResetCodeVerified(ctx context.Context, id uuid.UUID) error {
	return database.ExecWithRowsAffectedContext(
		ctx,
		repo.Database,
		`UPDATE staff_password_reset_codes SET verified_at = NOW() WHERE id = $1`,
		id,
	)
}

func (repo *PostgresAuthRepository) MarkResetCodeUsed(ctx context.Context, id uuid.UUID) error {
	return database.ExecWithRowsAffectedContext(
		ctx,
		repo.Database,
		`UPDATE staff_password_reset_codes SET used_at = NOW() WHERE id = $1`,
		id,
	)
}
