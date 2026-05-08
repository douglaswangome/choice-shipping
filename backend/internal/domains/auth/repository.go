package auth

import (
	"database/sql"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type PostgresAuthRepository struct {
	Database *sql.DB
}

func NewPostgresAuthRepository(db *sql.DB) *PostgresAuthRepository {
	return &PostgresAuthRepository{Database: db}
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

func (repo *PostgresAuthRepository) GetAuthByUsernameOrPhone(login string) (*authRecord, error) {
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

func (repo *PostgresAuthRepository) GetAuthByID(id uuid.UUID) (*authRecord, error) {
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

func (repo *PostgresAuthRepository) ListStaff(query query_params.QueryParams) ([]*Staff, int, error) {
	allowed := map[string]bool{"name": true, "phone": true, "created_at": true}
	b := query_params.NewQueryBuilder(
		"staff",
		"id, name, phone, created_at, updated_at",
		query,
		allowed,
		"created_at DESC",
		false,
		"name", "phone",
	)

	totalItems, err := database.CountQuery(repo.Database, b.CountQuery(), b.Args...)
	if err != nil {
		return nil, 0, err
	}

	staff, err := database.QueryRows(repo.Database, b.DataQuery(), scanStaff, b.DataArgs()...)
	if err != nil {
		return nil, 0, err
	}

	return staff, totalItems, nil
}

func (repo *PostgresAuthRepository) ListAllStaff() ([]*Staff, error) {
	query := `
		SELECT id, name, phone, created_at, updated_at
		FROM staff
		ORDER BY created_at DESC
	`
	return database.QueryRows(repo.Database, query, scanStaff)
}

func scanStaff(rows *sql.Rows) (*Staff, error) {
	s := &Staff{}
	err := rows.Scan(&s.ID, &s.Name, &s.Phone, &s.CreatedAt, &s.UpdatedAt)
	return s, err
}
