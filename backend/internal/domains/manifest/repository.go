package manifest

import (
	"context"
	"database/sql"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type PostgresManifestRepository struct {
	Database *sql.DB
}

func NewPostgresManifestRepository(db *sql.DB) *PostgresManifestRepository {
	return &PostgresManifestRepository{
		Database: db,
	}
}

func (repo *PostgresManifestRepository) CreateManifest(ctx context.Context, manifest *Manifest) (*Manifest, error) {
	query := `
		INSERT into manifests (name, groupage, remarks, date, cbm, weight, amount)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, name, groupage, remarks, to_char(date, 'YYYY-MM-DD'), cbm, weight, amount;
	`

	err := database.WithTransactionContext(
		ctx,
		repo.Database,
		func(tx *sql.Tx) error {
			return tx.QueryRow(
				query,
				manifest.Name,
				manifest.Groupage,
				manifest.Remarks,
				manifest.Date,
				manifest.CBM,
				manifest.Weight,
				manifest.Amount,
			).Scan(
				&manifest.ID,
				&manifest.Name,
				&manifest.Groupage,
				&manifest.Remarks,
				&manifest.Date,
				&manifest.CBM,
				&manifest.Weight,
				&manifest.Amount,
			)
		},
	)
	if err != nil {
		return nil, err
	}

	return manifest, nil
}

func (repo *PostgresManifestRepository) CreateManifestTx(tx *sql.Tx, manifest *Manifest) (*Manifest, error) {
	query := `
    INSERT INTO manifests (name, groupage, remarks, date, cbm, weight, amount)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, name, groupage, remarks, to_char(date, 'YYYY-MM-DD'), cbm, weight, amount;
`

	err := tx.QueryRow(
		query,
		manifest.Name,
		manifest.Groupage,
		manifest.Remarks,
		manifest.Date,
		manifest.CBM,
		manifest.Weight,
		manifest.Amount,
	).Scan(
		&manifest.ID,
		&manifest.Name,
		&manifest.Groupage,
		&manifest.Remarks,
		&manifest.Date,
		&manifest.CBM,
		&manifest.Weight,
		&manifest.Amount,
	)
	if err != nil {
		return nil, err
	}

	return manifest, nil
}

func (repo *PostgresManifestRepository) GetManifestByID(id uuid.UUID) (*Manifest, error) {
	query := `
		SELECT id, name, groupage, remarks, to_char(date, 'YYYY-MM-DD'), cbm, weight, amount
		FROM manifests
		WHERE id = $1
	`

	manifest, err := database.QueryRow(
		repo.Database,
		query,
		scanManifest,
		id,
	)
	if err != nil {
		return nil, err
	}

	return manifest, nil
}

func (repo *PostgresManifestRepository) ListManifests(query query_params.QueryParams) ([]*Manifest, int, error) {
	allowed := map[string]bool{"id": true, "name": true, "groupage": true, "date": true}
	b := query_params.NewQueryBuilder(
		"manifests",
		"id, name, groupage, remarks, to_char(date, 'YYYY-MM-DD'), cbm, weight, amount",
		query,
		allowed,
		"created_at DESC",
		false,
		"name",
	)

	totalItems, err := database.CountQuery(repo.Database, b.CountQuery(), b.Args...)
	if err != nil {
		return nil, 0, err
	}

	manifests, err := database.QueryRows(
		repo.Database,
		b.DataQuery(),
		scanManifests,
		b.DataArgs()...,
	)
	if err != nil {
		return nil, 0, err
	}

	return manifests, totalItems, nil
}

func (repo *PostgresManifestRepository) ListAllManifests() ([]*Manifest, error) {
	query := `
		SELECT id, name, groupage, remarks, to_char(date, 'YYYY-MM-DD'), cbm, weight, amount
		FROM manifests
		ORDER BY created_at DESC
	`

	manifests, err := database.QueryRows(
		repo.Database,
		query,
		scanManifests,
	)
	if err != nil {
		return nil, err
	}

	return manifests, nil
}

func scanManifests(rows *sql.Rows) (*Manifest, error) {
	m := &Manifest{}
	err := rows.Scan(
		&m.ID,
		&m.Name,
		&m.Groupage,
		&m.Remarks,
		&m.Date,
		&m.CBM,
		&m.Weight,
		&m.Amount,
	)
	return m, err
}

func scanManifest(row *sql.Row) (*Manifest, error) {
	m := &Manifest{}
	err := row.Scan(
		&m.ID,
		&m.Name,
		&m.Groupage,
		&m.Remarks,
		&m.Date,
		&m.CBM,
		&m.Weight,
		&m.Amount,
	)
	return m, err
}
