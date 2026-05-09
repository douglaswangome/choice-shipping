package delivery_note

import (
	"context"
	"database/sql"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type PostgresDeliveryNoteRepository struct {
	Database *sql.DB
}

func NewPostgresDeliveryNoteRepository(db *sql.DB) *PostgresDeliveryNoteRepository {
	return &PostgresDeliveryNoteRepository{Database: db}
}

func (repo *PostgresDeliveryNoteRepository) CreateDeliveryNote(ctx context.Context, note *DeliveryNote, items []DeliveryNoteItem) (*DeliveryNote, []DeliveryNoteItem, error) {
	err := database.WithTransaction(repo.Database, func(tx *sql.Tx) error {
		query := `
			INSERT INTO delivery_notes (
				manifest_item_id, delivered_by, delivered_by_id,
				collected_by_id, delivered_at, notes
			)
			VALUES ($1, $2, $3, $4, $5, $6)
			RETURNING id, name, manifest_item_id, delivered_by,
			          delivered_by_id, collected_by_id,
			          delivered_at, notes, created_at, updated_at
		`
		err := tx.QueryRowContext(ctx, query,
			note.ManifestItemID,
			note.DeliveredBy,
			note.DeliveredByID,
			note.CollectedByID,
			note.DeliveredAt,
			note.Notes,
		).Scan(
			&note.ID,
			&note.Name,
			&note.ManifestItemID,
			&note.DeliveredBy,
			&note.DeliveredByID,
			&note.CollectedByID,
			&note.DeliveredAt,
			&note.Notes,
			&note.CreatedAt,
			&note.UpdatedAt,
		)
		if err != nil {
			return err
		}

		for i := range items {
			itemQuery := `
				INSERT INTO delivery_note_items (delivery_note_id, goods_description_id, quantity_delivered)
				VALUES ($1, $2, $3)
				RETURNING id, delivery_note_id, goods_description_id, quantity_delivered
			`
			err := tx.QueryRowContext(ctx, itemQuery,
				note.ID,
				items[i].GoodsDescriptionID,
				items[i].QuantityDelivered,
			).Scan(
				&items[i].ID,
				&items[i].DeliveryNoteID,
				&items[i].GoodsDescriptionID,
				&items[i].QuantityDelivered,
			)
			if err != nil {
				return err
			}
		}

		return nil
	})
	if err != nil {
		return nil, nil, err
	}

	return note, items, nil
}

func (repo *PostgresDeliveryNoteRepository) GetDeliveryNoteByID(ctx context.Context, id uuid.UUID) (*DeliveryNote, []DeliveryNoteItem, error) {
	note := &DeliveryNote{}
	query := `
		SELECT id, name, manifest_item_id, delivered_by,
		       delivered_by_id, collected_by_id,
		       delivered_at, notes, created_at, updated_at
		FROM delivery_notes
		WHERE id = $1
	`
	err := repo.Database.QueryRowContext(ctx, query, id).Scan(
		&note.ID,
		&note.Name,
		&note.ManifestItemID,
		&note.DeliveredBy,
		&note.DeliveredByID,
		&note.CollectedByID,
		&note.DeliveredAt,
		&note.Notes,
		&note.CreatedAt,
		&note.UpdatedAt,
	)
	if err != nil {
		return nil, nil, err
	}

	itemsQuery := `
		SELECT id, delivery_note_id, goods_description_id, quantity_delivered
		FROM delivery_note_items
		WHERE delivery_note_id = $1
	`
	rows, err := repo.Database.QueryContext(ctx, itemsQuery, note.ID)
	if err != nil {
		return nil, nil, err
	}
	defer rows.Close()

	var items []DeliveryNoteItem
	for rows.Next() {
		var item DeliveryNoteItem
		if err := rows.Scan(
			&item.ID,
			&item.DeliveryNoteID,
			&item.GoodsDescriptionID,
			&item.QuantityDelivered,
		); err != nil {
			return nil, nil, err
		}
		items = append(items, item)
	}

	return note, items, nil
}

func (repo *PostgresDeliveryNoteRepository) ListDeliveryNotes(query query_params.QueryParams) ([]*DeliveryNote, int, error) {
	allowed := map[string]bool{
		"manifest_id":      true,
		"manifest_item_id": true,
		"name":             true,
		"delivered_by":     true,
		"delivered_at":     true,
		"created_at":       true,
	}
	b := query_params.NewQueryBuilder(
		"delivery_notes dn JOIN manifest_items mi ON mi.id = dn.manifest_item_id",
		`dn.id, dn.name, dn.manifest_item_id, dn.delivered_by,
		 dn.delivered_by_id, dn.collected_by_id,
		 dn.delivered_at, dn.notes, dn.created_at, dn.updated_at`,
		query,
		allowed,
		"dn.delivered_at DESC",
		false,
		"dn.name", "dn.delivered_by",
	)

	totalItems, err := database.CountQuery(repo.Database, b.CountQuery(), b.Args...)
	if err != nil {
		return nil, 0, err
	}

	notes, err := database.QueryRows(repo.Database, b.DataQuery(), scanDeliveryNotes, b.DataArgs()...)
	if err != nil {
		return nil, 0, err
	}

	return notes, totalItems, nil
}

func (repo *PostgresDeliveryNoteRepository) DeleteDeliveryNote(ctx context.Context, id uuid.UUID) error {
	return database.ExecWithRowsAffected(
		repo.Database,
		`DELETE FROM delivery_notes WHERE id = $1`,
		id,
	)
}

func scanDeliveryNotes(rows *sql.Rows) (*DeliveryNote, error) {
	note := &DeliveryNote{}
	err := rows.Scan(
		&note.ID,
		&note.Name,
		&note.ManifestItemID,
		&note.DeliveredBy,
		&note.DeliveredByID,
		&note.CollectedByID,
		&note.DeliveredAt,
		&note.Notes,
		&note.CreatedAt,
		&note.UpdatedAt,
	)
	return note, err
}
