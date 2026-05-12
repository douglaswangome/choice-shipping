package delivery_note

import (
	"context"
	"database/sql"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/goods_description"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/manifest_item"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type PostgresDeliveryNoteRepository struct {
	Database             *sql.DB
	GoodsDescriptionRepo goods_description.Repository
	ManifestItemRepo     manifest_item.Repository
}

func NewPostgresDeliveryNoteRepository(db *sql.DB, goodsDescriptionRepo goods_description.Repository, manifestItemRepo manifest_item.Repository) *PostgresDeliveryNoteRepository {
	return &PostgresDeliveryNoteRepository{
		Database:             db,
		GoodsDescriptionRepo: goodsDescriptionRepo,
		ManifestItemRepo:     manifestItemRepo,
	}
}

func (repo *PostgresDeliveryNoteRepository) CreateDeliveryNote(ctx context.Context, note *DeliveryNote, items []DeliveryNoteItem) (*DeliveryNote, []DeliveryNoteItem, error) {
	err := database.WithTransactionContext(ctx, repo.Database, func(tx *sql.Tx) error {
		query := `
			INSERT INTO delivery_notes (
				manifest_item_id, delivered_by_id,
				collected_by_id, received_by, delivered_at, notes
			)
			VALUES ($1, $2, $3, $4, $5, $6)
			RETURNING id, name, manifest_item_id,
			          delivered_by_id, collected_by_id, received_by,
			          delivered_at, notes, created_at, updated_at
		`
		err := tx.QueryRowContext(ctx, query,
			note.ManifestItemID,
			note.DeliveredByID,
			note.CollectedByID,
			note.ReceivedBy,
			note.DeliveredAt,
			note.Notes,
		).Scan(
			&note.ID,
			&note.Name,
			&note.ManifestItemID,
			&note.DeliveredByID,
			&note.CollectedByID,
			&note.ReceivedBy,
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

			err = repo.GoodsDescriptionRepo.UpdateDeliveryQuantityTx(ctx, tx, items[i].GoodsDescriptionID, items[i].QuantityDelivered)
			if err != nil {
				return err
			}
		}

		newStatus, err := resolveDeliveryStatus(ctx, tx, note)
		if err != nil {
			return err
		}

		return repo.ManifestItemRepo.UpdateDeliveryStatusTx(ctx, tx, note.ManifestItemID, newStatus)
	})
	if err != nil {
		return nil, nil, err
	}

	return note, items, nil
}

func (repo *PostgresDeliveryNoteRepository) GetDeliveryNoteByID(ctx context.Context, id uuid.UUID) (*DeliveryNote, []DeliveryNoteItem, error) {
	note := &DeliveryNote{}
	query := `
		SELECT id, name, manifest_item_id,
		       delivered_by_id, collected_by_id, received_by,
		       delivered_at, notes, created_at, updated_at
		FROM delivery_notes
		WHERE id = $1
	`
	err := repo.Database.QueryRowContext(ctx, query, id).Scan(
		&note.ID,
		&note.Name,
		&note.ManifestItemID,
		&note.DeliveredByID,
		&note.CollectedByID,
		&note.ReceivedBy,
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
	if vals, ok := query.Filters["created_at"]; ok {
		query.Filters["dn.created_at"] = vals
		delete(query.Filters, "created_at")
	}

	allowed := map[string]bool{
		"manifest_id":      true,
		"manifest_item_id": true,
		"name":             true,
		"delivered_by_id":  true,
		"collected_by_id":  true,
		"received_by":      true,
		"delivered_at":     true,
		"dn.created_at":    true,
	}
	b := query_params.NewQueryBuilder(
		"delivery_notes dn JOIN manifest_items mi ON mi.id = dn.manifest_item_id",
		`dn.id, dn.name, dn.manifest_item_id,
		 dn.delivered_by_id, dn.collected_by_id, dn.received_by,
		 dn.delivered_at, dn.notes, dn.created_at, dn.updated_at`,
		query,
		allowed,
		"dn.delivered_at DESC",
		false,
		"dn.name", "dn.delivered_by_id", "dn.collected_by_id", "dn.received_by",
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
	return database.WithTransactionContext(ctx, repo.Database, func(tx *sql.Tx) error {
		itemsQuery := `SELECT goods_description_id, quantity_delivered FROM delivery_note_items WHERE delivery_note_id = $1`
		rows, err := tx.QueryContext(ctx, itemsQuery, id)
		if err != nil {
			return err
		}

		for rows.Next() {
			var goodsID uuid.UUID
			var qty int
			if err := rows.Scan(&goodsID, &qty); err != nil {
				rows.Close()
				return err
			}
			updateQuery := `UPDATE goods_descriptions SET delivered_quantity = delivered_quantity - $1 WHERE id = $2`
			if _, err := tx.ExecContext(ctx, updateQuery, qty, goodsID); err != nil {
				rows.Close()
				return err
			}
		}
		rows.Close()

		if err := rows.Err(); err != nil {
			return err
		}

		_, err = tx.ExecContext(ctx, `DELETE FROM delivery_notes WHERE id = $1`, id)
		return err
	})
}

func scanDeliveryNotes(rows *sql.Rows) (*DeliveryNote, error) {
	note := &DeliveryNote{}
	err := rows.Scan(
		&note.ID,
		&note.Name,
		&note.ManifestItemID,
		&note.DeliveredByID,
		&note.CollectedByID,
		&note.ReceivedBy,
		&note.DeliveredAt,
		&note.Notes,
		&note.CreatedAt,
		&note.UpdatedAt,
	)
	return note, err
}

func resolveDeliveryStatus(ctx context.Context, tx *sql.Tx, note *DeliveryNote) (string, error) {
	var totalQuantity, totalDelivered int
	err := tx.QueryRowContext(ctx, `
		SELECT 
			COALESCE(SUM(quantity), 0), 
			COALESCE(SUM(delivered_quantity), 0)
		FROM goods_descriptions
		WHERE manifest_item_id = $1
	`, note.ManifestItemID).Scan(&totalQuantity, &totalDelivered)

	if err != nil {
		return "", err
	}

	// Logic check: Are all items accounted for?
	fullyDelivered := totalQuantity > 0 && totalDelivered >= totalQuantity

	if !fullyDelivered {
		return "partial", nil
	}

	if note.CollectedByID != nil {
		return "collected", nil
	}

	if note.DeliveredByID != nil {
		return "delivered", nil
	}

	return "partial", nil
}
