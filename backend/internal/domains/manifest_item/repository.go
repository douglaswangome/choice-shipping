package manifest_item

import (
	"context"
	"database/sql"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
	"github.com/lib/pq"
)

type PostgresManifestItemRepository struct {
	Database *sql.DB
}

func NewPostgresManifestItemRepository(db *sql.DB) *PostgresManifestItemRepository {
	return &PostgresManifestItemRepository{Database: db}
}

func (repo *PostgresManifestItemRepository) CreateManifestItem(ctx context.Context, manifestItem *ManifestItem) (*ManifestItem, error) {
	err := database.WithTransactionContext(
		ctx,
		repo.Database,
		func(tx *sql.Tx) error {
			return execCreateManifestItem(tx, manifestItem)
		},
	)
	if err != nil {
		return nil, err
	}

	return manifestItem, nil
}

func (repo *PostgresManifestItemRepository) CreateManifestItemTx(tx *sql.Tx, manifestItem *ManifestItem) (*ManifestItem, error) {
	if err := execCreateManifestItem(tx, manifestItem); err != nil {
		return nil, err
	}
	return manifestItem, nil
}

func (repo *PostgresManifestItemRepository) GetManifestItemByID(id uuid.UUID) (*ManifestItem, error) {
	query := `
		SELECT 
			id,
			manifest_id,
			hbl,
			marks,
			shipping_orders,
			force_shipper,
			shipper_id,
			quantity,
			cbm,
			weight,
			force_consignee,
			consignee_id,
			dest_port_id,
			amount,
			deposit,
			need_delivery,
			remarks,
			delivery_status,
			message_status
		FROM manifest_items
		WHERE id = $1
	`

	manifestItem, err := database.QueryRow(
		repo.Database,
		query,
		scanManifestItem,
		id,
	)
	if err != nil {
		return nil, err
	}

	return manifestItem, nil
}

func (repo *PostgresManifestItemRepository) UpdateMessageStatus(ctx context.Context, id uuid.UUID, status string) error {
	query := `
		UPDATE manifest_items
		SET message_status = $1
		WHERE id = $2
	`
	return database.ExecWithRowsAffectedContext(ctx, repo.Database, query, status, id)
}

func (repo *PostgresManifestItemRepository) UpdateDeliveryStatusTx(ctx context.Context, tx *sql.Tx, id uuid.UUID, status string) error {
	query := `
		UPDATE manifest_items
		SET delivery_status = $1
		WHERE id = $2
	`
	result, err := tx.ExecContext(ctx, query, status, id)
	if err != nil {
		return err
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rowsAffected == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (repo *PostgresManifestItemRepository) ListManifestItems(query query_params.QueryParams) ([]*ManifestItem, int, error) {
	allowed := map[string]bool{"id": true, "manifest_id": true, "hbl": true, "shipper_id": true, "consignee_id": true, "dest_port_id": true}
	b := query_params.NewQueryBuilder(
		"manifest_items",
		"id, manifest_id, hbl, marks, shipping_orders, force_shipper, shipper_id, quantity, cbm, weight, force_consignee, consignee_id, dest_port_id, amount, deposit, need_delivery, remarks, delivery_status, message_status",
		query,
		allowed,
		"created_at DESC",
		false,
		"hbl", "marks",
	)

	totalItems, err := database.CountQuery(repo.Database, b.CountQuery(), b.Args...)
	if err != nil {
		return nil, 0, err
	}

	manifestItems, err := database.QueryRows(
		repo.Database,
		b.DataQuery(),
		scanManifestItems,
		b.DataArgs()...,
	)
	if err != nil {
		return nil, 0, err
	}

	return manifestItems, totalItems, nil
}

func (repo *PostgresManifestItemRepository) ListAllManifestItems() ([]*ManifestItem, error) {
	query := `
		SELECT 
			id,
			manifest_id,
			hbl,
			marks,
			shipping_orders,
			force_shipper,
			shipper_id,
			quantity,
			cbm,
			weight,
			force_consignee,
			consignee_id,
			dest_port_id,
			amount,
			deposit,
			need_delivery,
			remarks,
			delivery_status,
			message_status
		FROM manifest_items
		ORDER BY created_at DESC
	`

	manifestItems, err := database.QueryRows(
		repo.Database,
		query,
		scanManifestItems,
	)
	if err != nil {
		return nil, err
	}

	return manifestItems, nil
}

func scanManifestItems(rows *sql.Rows) (*ManifestItem, error) {
	m := &ManifestItem{}
	err := rows.Scan(
		&m.ID,
		&m.ManifestID,
		&m.HBL,
		&m.Marks,
		pq.Array(&m.ShippingOrders),
		&m.ForceShipper,
		&m.ShipperID,
		&m.Quantity,
		&m.CBM,
		&m.Weight,
		&m.ForceConsignee,
		&m.ConsigneeID,
		&m.DestPortID,
		&m.Amount,
		&m.Deposit,
		&m.NeedDelivery,
		&m.Remarks,
		&m.DeliveryStatus,
		&m.MessageStatus,
	)
	return m, err
}

func scanManifestItem(row *sql.Row) (*ManifestItem, error) {
	m := &ManifestItem{}
	err := row.Scan(
		&m.ID,
		&m.ManifestID,
		&m.HBL,
		&m.Marks,
		pq.Array(&m.ShippingOrders),
		&m.ForceShipper,
		&m.ShipperID,
		&m.Quantity,
		&m.CBM,
		&m.Weight,
		&m.ForceConsignee,
		&m.ConsigneeID,
		&m.DestPortID,
		&m.Amount,
		&m.Deposit,
		&m.NeedDelivery,
		&m.Remarks,
		&m.DeliveryStatus,
		&m.MessageStatus,
	)
	return m, err
}

func execCreateManifestItem(tx *sql.Tx, manifestItem *ManifestItem) error {
	query := `
        INSERT INTO manifest_items (
            manifest_id, hbl, marks, shipping_orders,
            shipper_id, quantity, cbm, weight,
            consignee_id, dest_port_id, amount, deposit,
            need_delivery, remarks
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING
            id, manifest_id, hbl, marks, shipping_orders,
            force_shipper, shipper_id, quantity, cbm, weight,
            force_consignee, consignee_id, dest_port_id, amount, deposit,
            need_delivery, remarks, delivery_status, message_status;
    `

	return tx.QueryRow(
		query,
		manifestItem.ManifestID,
		manifestItem.HBL,
		manifestItem.Marks,
		pq.Array(manifestItem.ShippingOrders),
		manifestItem.ShipperID,
		manifestItem.Quantity,
		manifestItem.CBM,
		manifestItem.Weight,
		manifestItem.ConsigneeID,
		manifestItem.DestPortID,
		manifestItem.Amount,
		manifestItem.Deposit,
		manifestItem.NeedDelivery,
		manifestItem.Remarks,
	).Scan(
		&manifestItem.ID,
		&manifestItem.ManifestID,
		&manifestItem.HBL,
		&manifestItem.Marks,
		pq.Array(&manifestItem.ShippingOrders),
		&manifestItem.ForceShipper,
		&manifestItem.ShipperID,
		&manifestItem.Quantity,
		&manifestItem.CBM,
		&manifestItem.Weight,
		&manifestItem.ForceConsignee,
		&manifestItem.ConsigneeID,
		&manifestItem.DestPortID,
		&manifestItem.Amount,
		&manifestItem.Deposit,
		&manifestItem.NeedDelivery,
		&manifestItem.Remarks,
		&manifestItem.DeliveryStatus,
		&manifestItem.MessageStatus,
	)
}
