package delivery_note

import (
	"errors"
	"time"

	"github.com/google/uuid"
)

func NewDeliveryNote(req CreateDeliveryNoteRequest) (*DeliveryNote, []DeliveryNoteItem, error) {
	if req.ManifestItemID == uuid.Nil {
		return nil, nil, errors.New("manifest_item_id is required")
	}
	if len(req.Items) == 0 {
		return nil, nil, errors.New("at least one item is required")
	}

	if req.DeliveredByID == nil && req.CollectedByID == nil && req.ReceivedBy == nil {
		return nil, nil, errors.New("either delivered_by_id, collected_by_id or received_by must be set")
	}
	if req.DeliveredByID != nil && req.CollectedByID != nil && req.ReceivedBy != nil {
		return nil, nil, errors.New("only one of delivered_by_id, collected_by_id or received_by can be set")
	}

	deliveredAt := req.DeliveredAt
	if deliveredAt.IsZero() {
		deliveredAt = time.Now()
	}

	note := &DeliveryNote{
		ManifestItemID: req.ManifestItemID,
		DeliveredBy:    req.DeliveredBy,
		DeliveredByID:  req.DeliveredByID,
		CollectedByID:  req.CollectedByID,
		DeliveredAt:    deliveredAt,
		Notes:          req.Notes,
	}

	items := make([]DeliveryNoteItem, 0, len(req.Items))
	for _, item := range req.Items {
		dni := DeliveryNoteItem{
			GoodsDescriptionID: item.GoodsDescriptionID,
			QuantityDelivered:  item.QuantityDelivered,
		}
		if err := dni.ValidateDeliveryNoteItem(); err != nil {
			return nil, nil, err
		}
		items = append(items, dni)
	}

	return note, items, nil
}
