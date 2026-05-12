package staff

import (
	"context"
	"database/sql"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type PostgresStaffRepository struct {
	Database *sql.DB
}

func NewPostgresStaffRepository(db *sql.DB) *PostgresStaffRepository {
	return &PostgresStaffRepository{Database: db}
}

func (repo *PostgresStaffRepository) GetStaffByID(id uuid.UUID) (*Staff, error) {
	query := `
		SELECT id, name, phone, is_deleted, created_at, updated_at
		FROM staff
		WHERE id = $1 AND is_deleted = FALSE
	`

	staff, err := database.QueryRow(
		repo.Database,
		query,
		scanStaffRow,
		id,
	)
	if err != nil {
		return nil, err
	}

	return staff, nil
}

func (repo *PostgresStaffRepository) UpdateStaff(ctx context.Context, staff *Staff) (*Staff, error) {
	query := `
		UPDATE staff
		SET name = $1, phone = $2, updated_at = NOW()
		WHERE id = $3 AND is_deleted = FALSE
		RETURNING id, name, phone, is_deleted, created_at, updated_at;
	`

	err := database.WithTransactionContext(
		ctx,
		repo.Database,
		func(tx *sql.Tx) error {
			return tx.QueryRow(
				query,
				staff.Name,
				staff.Phone,
				staff.ID,
			).Scan(
				&staff.ID,
				&staff.Name,
				&staff.Phone,
				&staff.IsDeleted,
				&staff.CreatedAt,
				&staff.UpdatedAt,
			)
		},
	)
	if err != nil {
		return nil, err
	}

	return staff, nil
}

func (repo *PostgresStaffRepository) DeleteStaff(ctx context.Context, id uuid.UUID) error {
	query := `
		UPDATE staff
		SET is_deleted = TRUE, updated_at = NOW()
		WHERE id = $1 AND is_deleted = FALSE
	`

	return database.ExecWithRowsAffectedContext(ctx, repo.Database, query, id)
}

func (repo *PostgresStaffRepository) ListStaff(query query_params.QueryParams) ([]*Staff, int, error) {
	if _, ok := query.Filters["is_deleted"]; !ok {
		query.Filters["is_deleted"] = []string{"false"}
	}

	allowed := map[string]bool{"id": true, "name": true, "phone": true, "created_at": true}
	b := query_params.NewQueryBuilder(
		"staff",
		"id, name, phone, is_deleted, created_at, updated_at",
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

	staff, err := database.QueryRows(
		repo.Database,
		b.DataQuery(),
		scanStaff,
		b.DataArgs()...,
	)
	if err != nil {
		return nil, 0, err
	}

	return staff, totalItems, nil
}

func (repo *PostgresStaffRepository) ListAllStaff() ([]*Staff, error) {
	query := `
		SELECT id, name, phone, is_deleted, created_at, updated_at
		FROM staff
		WHERE is_deleted = FALSE
		ORDER BY created_at DESC
	`

	staff, err := database.QueryRows(
		repo.Database,
		query,
		scanStaff,
	)
	if err != nil {
		return nil, err
	}

	return staff, nil
}

func scanStaff(rows *sql.Rows) (*Staff, error) {
	s := &Staff{}
	if err := rows.Scan(
		&s.ID,
		&s.Name,
		&s.Phone,
		&s.IsDeleted,
		&s.CreatedAt,
		&s.UpdatedAt,
	); err != nil {
		return nil, err
	}
	return s, nil
}

func scanStaffRow(row *sql.Row) (*Staff, error) {
	s := &Staff{}
	if err := row.Scan(
		&s.ID,
		&s.Name,
		&s.Phone,
		&s.IsDeleted,
		&s.CreatedAt,
		&s.UpdatedAt,
	); err != nil {
		return nil, err
	}
	return s, nil
}
