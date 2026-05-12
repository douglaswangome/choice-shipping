package dest_port

import (
	"context"
	"database/sql"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type PostgresDestPortRepository struct {
	Database *sql.DB
}

func NewPostgresDestPortRepository(db *sql.DB) *PostgresDestPortRepository {
	return &PostgresDestPortRepository{Database: db}
}

func (repo *PostgresDestPortRepository) CreateDestPort(ctx context.Context, destPort *DestPort) (*DestPort, error) {
	query := `
		INSERT into dest_ports (city, country)	
		VALUES ($1, $2)
		RETURNING id, city, country;
	`

	err := database.WithTransactionContext(
		ctx,
		repo.Database,
		func(tx *sql.Tx) error {
			return tx.QueryRow(
				query,
				destPort.City,
				destPort.Country,
			).Scan(&destPort.ID, &destPort.City, &destPort.Country)
		},
	)
	if err != nil {
		return nil, err
	}

	return destPort, nil
}

func (repo *PostgresDestPortRepository) CreateDestPortTx(tx *sql.Tx, destPort *DestPort) (*DestPort, error) {
	query := `
		INSERT into dest_ports (city, country)
		VALUES ($1, $2)
		RETURNING id, city, country;
	`

	if err := tx.QueryRow(
		query,
		destPort.City,
		destPort.Country,
	).Scan(&destPort.ID, &destPort.City, &destPort.Country); err != nil {
		return nil, err
	}

	return destPort, nil
}

func (repo *PostgresDestPortRepository) GetDestPortByCityCountry(city string, country string) (*DestPort, error) {
	query := `
		SELECT id, city, country
		FROM dest_ports
		WHERE city = $1 AND country = $2
		LIMIT 1
	`

	destPort, err := database.QueryRow(
		repo.Database,
		query,
		scanDestPort,
		city,
		country,
	)
	if err != nil {
		return nil, err
	}

	return destPort, nil
}

func (repo *PostgresDestPortRepository) GetDestPortByCityAndCountryTx(tx *sql.Tx, city string, country string) (*DestPort, error) {
	query := `
		SELECT id, city, country
		FROM dest_ports
		WHERE city = $1 AND country = $2
		LIMIT 1
	`

	row := tx.QueryRow(query, city, country)
	return scanDestPort(row)
}

func (repo *PostgresDestPortRepository) GetDestPortByID(id uuid.UUID) (*DestPort, error) {
	query := `
		SELECT id, city, country
		FROM dest_ports
		WHERE id = $1
	`

	destPort, err := database.QueryRow(
		repo.Database,
		query,
		scanDestPort,
		id,
	)
	if err != nil {
		return nil, err
	}

	return destPort, nil
}

func (repo *PostgresDestPortRepository) ListDestPorts(query query_params.QueryParams) ([]*DestPort, int, error) {
	allowed := map[string]bool{"id": true, "city": true, "country": true}
	b := query_params.NewQueryBuilder(
		"dest_ports",
		"id, city, country",
		query,
		allowed,
		"created_at DESC",
		false,
		"city", "country",
	)

	totalItems, err := database.CountQuery(repo.Database, b.CountQuery(), b.Args...)
	if err != nil {
		return nil, 0, err
	}

	destPorts, err := database.QueryRows(
		repo.Database,
		b.DataQuery(),
		scanDestPorts,
		b.DataArgs()...,
	)
	if err != nil {
		return nil, 0, err
	}

	return destPorts, totalItems, nil
}

func (repo *PostgresDestPortRepository) ListAllDestPorts() ([]*DestPort, error) {
	query := `
		SELECT id, city, country
		FROM dest_ports
		ORDER BY created_at DESC
	`

	destPorts, err := database.QueryRows(
		repo.Database,
		query,
		scanDestPorts,
	)
	if err != nil {
		return nil, err
	}

	return destPorts, nil
}

func scanDestPorts(rows *sql.Rows) (*DestPort, error) {
	d := &DestPort{}
	err := rows.Scan(
		&d.ID,
		&d.City,
		&d.Country,
	)
	return d, err
}

func scanDestPort(row *sql.Row) (*DestPort, error) {
	d := &DestPort{}
	err := row.Scan(
		&d.ID,
		&d.City,
		&d.Country,
	)
	return d, err
}
