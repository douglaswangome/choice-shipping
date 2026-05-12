package role

import (
	"context"
	"database/sql"
	"encoding/json"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/role/permission"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
	"github.com/lib/pq"
)

type PostgresRoleRepository struct {
	Database *sql.DB
}

func NewPostgresRoleRepository(db *sql.DB) *PostgresRoleRepository {
	return &PostgresRoleRepository{Database: db}
}

func (repo *PostgresRoleRepository) CreateRole(ctx context.Context, role *Role, permissionIDs []uuid.UUID) (*Role, error) {
	err := database.WithTransactionContext(ctx, repo.Database, func(tx *sql.Tx) error {
		query := `
            INSERT INTO roles (name, description)
            VALUES ($1, $2)
            RETURNING id, name, description, created_at, updated_at
        `
		if err := tx.QueryRow(query, role.Name, role.Description).Scan(
			&role.ID, &role.Name, &role.Description, &role.CreatedAt, &role.UpdatedAt,
		); err != nil {
			return err
		}

		return upsertRolePermissions(tx, role.ID, permissionIDs)
	})
	if err != nil {
		return nil, err
	}

	return repo.GetRoleByID(role.ID)
}

func (repo *PostgresRoleRepository) GetRoleByID(id uuid.UUID) (*Role, error) {
	query := `
        SELECT
            r.id, r.name, r.description, r.created_at, r.updated_at,
            COALESCE(
                JSON_AGG(JSON_BUILD_OBJECT('id', p.id, 'table_name', p.table_name, 'action', p.action))
                FILTER (WHERE p.id IS NOT NULL),
                '[]'
            ) AS permissions
        FROM roles r
        LEFT JOIN role_permissions rp ON rp.role_id = r.id
        LEFT JOIN permissions p ON p.id = rp.permission_id
        WHERE r.id = $1
        GROUP BY r.id
    `

	row := repo.Database.QueryRow(query, id)
	return scanRoleWithPermissions(row)
}

func (repo *PostgresRoleRepository) UpdateRole(ctx context.Context, role *Role, permissionIDs []uuid.UUID) (*Role, error) {
	err := database.WithTransactionContext(ctx, repo.Database, func(tx *sql.Tx) error {
		query := `
            UPDATE roles
            SET name = $1, description = $2, updated_at = NOW()
            WHERE id = $3
            RETURNING id, name, description, created_at, updated_at
        `
		if err := tx.QueryRow(query, role.Name, role.Description, role.ID).Scan(
			&role.ID, &role.Name, &role.Description, &role.CreatedAt, &role.UpdatedAt,
		); err != nil {
			return err
		}

		// Delete existing and re-insert
		if _, err := tx.Exec(`DELETE FROM role_permissions WHERE role_id = $1`, role.ID); err != nil {
			return err
		}

		return upsertRolePermissions(tx, role.ID, permissionIDs)
	})
	if err != nil {
		return nil, err
	}

	return repo.GetRoleByID(role.ID)
}

func (repo *PostgresRoleRepository) DeleteRole(ctx context.Context, id uuid.UUID) error {
	return database.ExecWithRowsAffectedContext(ctx, repo.Database, `DELETE FROM roles WHERE id = $1`, id)
}

func (repo *PostgresRoleRepository) ListRoles(query query_params.QueryParams) ([]*Role, int, error) {
	allowed := map[string]bool{"id": true, "name": true, "created_at": true}
	b := query_params.NewQueryBuilder(
		"roles",
		`id, name, description, created_at, updated_at,
		COALESCE(
			(
				SELECT JSON_AGG(JSON_BUILD_OBJECT('id', p.id, 'table_name', p.table_name, 'action', p.action))
				FROM role_permissions rp
				JOIN permissions p ON p.id = rp.permission_id
				WHERE rp.role_id = roles.id
			),
			'[]'
		) AS permissions`,
		query,
		allowed,
		"created_at DESC",
		false,
		"name", "description",
	)

	totalItems, err := database.CountQuery(repo.Database, b.CountQuery(), b.Args...)
	if err != nil {
		return nil, 0, err
	}

	roles, err := database.QueryRows(repo.Database, b.DataQuery(), scanRoleRowsWithPermissions, b.DataArgs()...)
	if err != nil {
		return nil, 0, err
	}

	return roles, totalItems, nil
}

func (repo *PostgresRoleRepository) ListAllRoles() ([]*Role, error) {
	query := `
        SELECT
            r.id, r.name, r.description, r.created_at, r.updated_at,
            COALESCE(
                JSON_AGG(JSON_BUILD_OBJECT('id', p.id, 'table_name', p.table_name, 'action', p.action))
                FILTER (WHERE p.id IS NOT NULL),
                '[]'
            ) AS permissions
        FROM roles r
        LEFT JOIN role_permissions rp ON rp.role_id = r.id
        LEFT JOIN permissions p ON p.id = rp.permission_id
        GROUP BY r.id
        ORDER BY r.created_at DESC
    `

	rows, err := repo.Database.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var roles []*Role
	for rows.Next() {
		role, err := scanRoleRowsWithPermissions(rows)
		if err != nil {
			return nil, err
		}
		roles = append(roles, role)
	}

	return roles, nil
}

func upsertRolePermissions(tx *sql.Tx, roleID uuid.UUID, permissionIDs []uuid.UUID) error {
	if len(permissionIDs) == 0 {
		return nil
	}

	query := `
        INSERT INTO role_permissions (role_id, permission_id)
        SELECT $1, UNNEST($2::uuid[])
        ON CONFLICT DO NOTHING
    `
	_, err := tx.Exec(query, roleID, pq.Array(permissionIDs))
	return err
}

func scanRoles(rows *sql.Rows) (*Role, error) {
	r := &Role{}
	var description sql.NullString
	if err := rows.Scan(&r.ID, &r.Name, &description, &r.CreatedAt, &r.UpdatedAt); err != nil {
		return nil, err
	}
	if description.Valid {
		r.Description = description.String
	}
	r.Permissions = []permission.Permission{}
	return r, nil
}

func scanRoleWithPermissions(row *sql.Row) (*Role, error) {
	r := &Role{}
	var description sql.NullString
	var permissionsJSON []byte
	if err := row.Scan(&r.ID, &r.Name, &description, &r.CreatedAt, &r.UpdatedAt, &permissionsJSON); err != nil {
		return nil, err
	}
	if description.Valid {
		r.Description = description.String
	}
	if err := parsePermissionsJSON(permissionsJSON, &r.Permissions); err != nil {
		return nil, err
	}
	return r, nil
}

func scanRoleRowsWithPermissions(rows *sql.Rows) (*Role, error) {
	r := &Role{}
	var description sql.NullString
	var permissionsJSON []byte
	if err := rows.Scan(&r.ID, &r.Name, &description, &r.CreatedAt, &r.UpdatedAt, &permissionsJSON); err != nil {
		return nil, err
	}
	if description.Valid {
		r.Description = description.String
	}
	if err := parsePermissionsJSON(permissionsJSON, &r.Permissions); err != nil {
		return nil, err
	}
	return r, nil
}

func parsePermissionsJSON(data []byte, out *[]permission.Permission) error {
	if len(data) == 0 {
		*out = []permission.Permission{}
		return nil
	}
	return json.Unmarshal(data, out)
}
