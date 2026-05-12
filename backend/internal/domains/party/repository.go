package party

import (
	"context"
	"database/sql"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type PostgresPartyRepository struct {
	Database *sql.DB
}

func NewPostgresPartyRepository(db *sql.DB) *PostgresPartyRepository {
	return &PostgresPartyRepository{
		Database: db,
	}
}

func (repo *PostgresPartyRepository) CreateParty(ctx context.Context, party *Party) (*Party, error) {
	query := `
		INSERT into parties (name, phone, is_shipper, is_consignee)	
		VALUES ($1, $2, $3, $4)
		RETURNING id, name, phone, is_shipper, is_consignee;
	`
	err := database.WithTransactionContext(
		ctx,
		repo.Database,
		func(tx *sql.Tx) error {
			return tx.QueryRow(
				query,
				party.Name,
				party.Phone,
				party.IsShipper,
				party.IsConsignee,
			).Scan(
				&party.ID,
				&party.Name,
				&party.Phone,
				&party.IsShipper,
				&party.IsConsignee,
			)
		},
	)
	if err != nil {
		return nil, err
	}

	return party, nil
}

func (repo *PostgresPartyRepository) CreatePartyTx(tx *sql.Tx, party *Party) (*Party, error) {
	query := `
		INSERT into parties (name, phone, is_shipper, is_consignee)
		VALUES ($1, $2, $3, $4)
		RETURNING id, name, phone, is_shipper, is_consignee;
	`

	if err := tx.QueryRow(
		query,
		party.Name,
		party.Phone,
		party.IsShipper,
		party.IsConsignee,
	).Scan(
		&party.ID,
		&party.Name,
		&party.Phone,
		&party.IsShipper,
		&party.IsConsignee,
	); err != nil {
		return nil, err
	}

	return party, nil
}

func (repo *PostgresPartyRepository) UpdateParty(ctx context.Context, party *Party) (*Party, error) {
	query := `
		UPDATE parties
		SET name = $1, phone = $2, is_shipper = $3, is_consignee = $4
		WHERE id = $5
		RETURNING id, name, phone, is_shipper, is_consignee;
	`
	err := database.WithTransactionContext(
		ctx,
		repo.Database,
		func(tx *sql.Tx) error {
			return tx.QueryRow(
				query,
				party.Name,
				party.Phone,
				party.IsShipper,
				party.IsConsignee,
				party.ID,
			).Scan(
				&party.ID,
				&party.Name,
				&party.Phone,
				&party.IsShipper,
				&party.IsConsignee,
			)
		},
	)
	if err != nil {
		return nil, err
	}

	return party, nil
}

func (repo *PostgresPartyRepository) UpdatePartyTx(tx *sql.Tx, party *Party) (*Party, error) {
	query := `
		UPDATE parties
		SET name = $1, phone = $2, is_shipper = $3, is_consignee = $4
		WHERE id = $5
		RETURNING id, name, phone, is_shipper, is_consignee;
	`

	if err := tx.QueryRow(
		query,
		party.Name,
		party.Phone,
		party.IsShipper,
		party.IsConsignee,
		party.ID,
	).Scan(
		&party.ID,
		&party.Name,
		&party.Phone,
		&party.IsShipper,
		&party.IsConsignee,
	); err != nil {
		return nil, err
	}

	return party, nil
}

func (repo *PostgresPartyRepository) GetPartyByPhone(phone string) (*Party, error) {
	query := `
		SELECT id, name, phone, is_shipper, is_consignee
		FROM parties
		WHERE phone = $1
		LIMIT 1
	`

	party, err := database.QueryRow(
		repo.Database,
		query,
		scanParty,
		phone,
	)
	if err != nil {
		return nil, err
	}

	return party, nil
}

func (repo *PostgresPartyRepository) GetPartyByPhoneTx(tx *sql.Tx, phone string) (*Party, error) {
	query := `
		SELECT id, name, phone, is_shipper, is_consignee
		FROM parties
		WHERE phone = $1
		LIMIT 1
	`
	row := tx.QueryRow(query, phone)
	return scanParty(row)
}

func (repo *PostgresPartyRepository) GetPartyByID(id uuid.UUID) (*Party, error) {
	query := `
		SELECT id, name, phone, is_shipper, is_consignee
		FROM parties
		WHERE id = $1
	`
	party, err := database.QueryRow(
		repo.Database,
		query,
		scanParty,
		id,
	)
	if err != nil {
		return nil, err
	}

	return party, nil
}

func (repo *PostgresPartyRepository) ListParties(query query_params.QueryParams) ([]*Party, int, error) {
	allowed := map[string]bool{"id": true, "phone": true, "is_shipper": true, "is_consignee": true}
	b := query_params.NewQueryBuilder(
		"parties",
		"id, name, phone, is_shipper, is_consignee",
		query,
		allowed,
		"created_at DESC",
		false,
		"name", "phone")

	totalItems, err := database.CountQuery(repo.Database, b.CountQuery(), b.Args...)
	if err != nil {
		return nil, 0, err
	}

	parties, err := database.QueryRows(
		repo.Database,
		b.DataQuery(),
		scanParties,
		b.DataArgs()...,
	)
	if err != nil {
		return nil, 0, err
	}

	return parties, totalItems, nil
}

func (repo *PostgresPartyRepository) ListAllParties() ([]*Party, error) {
	query := `
		SELECT id, name, phone, is_shipper, is_consignee
		FROM parties
		ORDER BY created_at DESC
	`

	parties, err := database.QueryRows(
		repo.Database,
		query,
		scanParties,
	)
	if err != nil {
		return nil, err
	}

	return parties, nil
}

func scanParties(rows *sql.Rows) (*Party, error) {
	p := &Party{}
	err := rows.Scan(
		&p.ID,
		&p.Name,
		&p.Phone,
		&p.IsShipper,
		&p.IsConsignee,
	)
	return p, err
}

func scanParty(row *sql.Row) (*Party, error) {
	p := &Party{}
	err := row.Scan(
		&p.ID,
		&p.Name,
		&p.Phone,
		&p.IsShipper,
		&p.IsConsignee,
	)
	return p, err
}
