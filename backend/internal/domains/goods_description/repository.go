package goods_description

import (
	"context"
	"database/sql"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type PostgresGoodsDescriptionRepository struct {
	Database *sql.DB
}

func NewPostgresGoodsDescriptionRepository(db *sql.DB) *PostgresGoodsDescriptionRepository {
	return &PostgresGoodsDescriptionRepository{Database: db}
}

func (repo *PostgresGoodsDescriptionRepository) CreateGoodsDescription(ctx context.Context, goodsDescription *GoodsDescription) (*GoodsDescription, error) {
	err := database.WithTransactionContext(
		ctx,
		repo.Database,
		func(tx *sql.Tx) error {
			return execCreateGoodsDescription(tx, goodsDescription)
		},
	)
	if err != nil {
		return nil, err
	}

	return goodsDescription, nil
}

func (repo *PostgresGoodsDescriptionRepository) CreateGoodsDescriptionTx(tx *sql.Tx, goodsDescription *GoodsDescription) (*GoodsDescription, error) {
	if err := execCreateGoodsDescription(tx, goodsDescription); err != nil {
		return nil, err
	}
	return goodsDescription, nil
}

func (repo *PostgresGoodsDescriptionRepository) GetGoodsDescriptionByID(id uuid.UUID) (*GoodsDescription, error) {
	query := `
		SELECT id, manifest_item_id, name, quantity, unit_of_measure_code, delivered_quantity
		FROM goods_descriptions
		WHERE id = $1
	`

	goodsDescription, err := database.QueryRow(
		repo.Database,
		query,
		scanGoodsDescription,
		id,
	)
	if err != nil {
		return nil, err
	}

	return goodsDescription, nil
}

func (repo *PostgresGoodsDescriptionRepository) UpdateDeliveryQuantityTx(ctx context.Context, tx *sql.Tx, id uuid.UUID, deliveredQuantity int) error {
	_, err := tx.ExecContext(ctx, `
		UPDATE goods_descriptions
		SET delivered_quantity = delivered_quantity + $1
		WHERE id = $2
	`, deliveredQuantity, id)
	return err
}

func (repo *PostgresGoodsDescriptionRepository) ListGoodsDescriptions(query query_params.QueryParams) ([]*GoodsDescription, int, error) {
	allowed := map[string]bool{"id": true, "manifest_item_id": true, "name": true, "quantity": true, "unit_of_measure_code": true, "delivered_quantity": true}
	b := query_params.NewQueryBuilder(
		"goods_descriptions",
		"id, manifest_item_id, name, quantity, unit_of_measure_code, delivered_quantity",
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

	goodsDescriptions, err := database.QueryRows(
		repo.Database,
		b.DataQuery(),
		scanGoodsDescriptions,
		b.DataArgs()...,
	)
	if err != nil {
		return nil, 0, err
	}

	return goodsDescriptions, totalItems, nil
}

func (repo *PostgresGoodsDescriptionRepository) ListAllGoodsDescriptions() ([]*GoodsDescription, error) {
	query := `
		SELECT id, manifest_item_id, name, quantity, unit_of_measure_code, delivered_quantity
		FROM goods_descriptions
		ORDER BY created_at DESC
	`

	goodsDescriptions, err := database.QueryRows(
		repo.Database,
		query,
		scanGoodsDescriptions,
	)
	if err != nil {
		return nil, err
	}

	return goodsDescriptions, nil
}

func scanGoodsDescriptions(rows *sql.Rows) (*GoodsDescription, error) {
	g := &GoodsDescription{}
	err := rows.Scan(
		&g.ID,
		&g.ManifestItemID,
		&g.Name,
		&g.Quantity,
		&g.UnitOfMeasureCode,
		&g.DeliveredQuantity,
	)
	return g, err
}

func scanGoodsDescription(row *sql.Row) (*GoodsDescription, error) {
	g := &GoodsDescription{}
	err := row.Scan(
		&g.ID,
		&g.ManifestItemID,
		&g.Name,
		&g.Quantity,
		&g.UnitOfMeasureCode,
		&g.DeliveredQuantity,
	)
	return g, err
}

func execCreateGoodsDescription(tx *sql.Tx, goodsDescription *GoodsDescription) error {
	query := `
		INSERT into goods_descriptions (manifest_item_id, name, quantity, unit_of_measure_code, delivered_quantity)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, manifest_item_id, name, quantity, unit_of_measure_code, delivered_quantity;
	`

	return tx.QueryRow(
		query,
		goodsDescription.ManifestItemID,
		goodsDescription.Name,
		goodsDescription.Quantity,
		goodsDescription.UnitOfMeasureCode,
		goodsDescription.DeliveredQuantity,
	).Scan(
		&goodsDescription.ID,
		&goodsDescription.ManifestItemID,
		&goodsDescription.Name,
		&goodsDescription.Quantity,
		&goodsDescription.UnitOfMeasureCode,
		&goodsDescription.DeliveredQuantity,
	)
}
