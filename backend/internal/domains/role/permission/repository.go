package permission

import (
	"database/sql"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
)

type PostgresPermissionRepository struct {
	Database *sql.DB
}

func NewPostgresPermissionRepository(db *sql.DB) *PostgresPermissionRepository {
	return &PostgresPermissionRepository{
		Database: db,
	}
}

func (repo *PostgresPermissionRepository) ListAllPermissions() ([]*Permission, error) {
	query := `
		SELECT id, table_name, action, created_at
		FROM permissions
		ORDER BY table_name
	`

	permissions, err := database.QueryRows(
		repo.Database,
		query,
		scanPermissions,
	)
	if err != nil {
		return nil, err
	}

	return permissions, nil
}

func scanPermissions(rows *sql.Rows) (*Permission, error) {
	p := &Permission{}
	err := rows.Scan(&p.ID, &p.TableName, &p.Action, &p.CreatedAt)
	if err != nil {
		return nil, err
	}
	return p, nil
}
