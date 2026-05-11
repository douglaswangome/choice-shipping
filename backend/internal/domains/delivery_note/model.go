package delivery_note

import (
	"context"
	"errors"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type DeliveryNote struct {
	ID             uuid.UUID  `json:"id"`
	ManifestItemID uuid.UUID  `json:"manifest_item_id"`
	Name           string     `json:"name"`
	DeliveredBy    string     `json:"delivered_by"`
	DeliveredByID  *uuid.UUID `json:"delivered_by_id"` // set if our staff delivered
	CollectedByID  *uuid.UUID `json:"collected_by_id"` // set if consignee collected — must be a party
	ReceivedBy     *string    `json:"received_by"`     // set if consignee sent someone to collect
	DeliveredAt    time.Time  `json:"delivered_at"`
	Notes          *string    `json:"notes"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

// IsCollection returns true if the consignee collected rather than us delivering
func (d *DeliveryNote) IsCollection() bool {
	return d.CollectedByID != nil
}

type DeliveryNoteItem struct {
	ID                 uuid.UUID `json:"id"`
	DeliveryNoteID     uuid.UUID `json:"delivery_note_id"`
	GoodsDescriptionID uuid.UUID `json:"goods_description_id"`
	QuantityDelivered  int       `json:"quantity_delivered"`
}

func (dni *DeliveryNoteItem) ValidateDeliveryNoteItem() error {
	if dni.QuantityDelivered <= 0 {
		return errors.New("quantity_delivered must be greater than 0")
	}
	return nil
}

type CreateDeliveryNoteItemRequest struct {
	GoodsDescriptionID uuid.UUID `json:"goods_description_id"`
	QuantityDelivered  int       `json:"quantity_delivered"`
}

type CreateDeliveryNoteRequest struct {
	ManifestItemID uuid.UUID                       `json:"manifest_item_id"`
	DeliveredBy    string                          `json:"delivered_by"`
	DeliveredByID  *uuid.UUID                      `json:"delivered_by_id"` // nil if collection
	CollectedByID  *uuid.UUID                      `json:"collected_by_id"` // nil if delivery — must be consignee party
	ReceivedBy     *string                         `json:"received_by"`     // nil unless consignee sent someone
	DeliveredAt    time.Time                       `json:"delivered_at"`
	Notes          *string                         `json:"notes"`
	Items          []CreateDeliveryNoteItemRequest `json:"items"`
}

type Response struct {
	ID             uuid.UUID          `json:"id"`
	ManifestItemID uuid.UUID          `json:"manifest_item_id"`
	Name           string             `json:"name"`
	DeliveredBy    string             `json:"delivered_by"`
	DeliveredByID  *uuid.UUID         `json:"delivered_by_id"`
	CollectedByID  *uuid.UUID         `json:"collected_by_id"`
	ReceivedBy     *string            `json:"received_by"`
	IsCollection   bool               `json:"is_collection"`
	DeliveredAt    time.Time          `json:"delivered_at"`
	Notes          *string            `json:"notes"`
	Items          []DeliveryNoteItem `json:"items"`
	CreatedAt      time.Time          `json:"created_at"`
	UpdatedAt      time.Time          `json:"updated_at"`
}

type ReportRow struct {
	Name             string          `json:"name"`
	IsCollection     bool            `json:"is_collection"`
	ConsigneeName    string          `json:"consignee_name"`
	ConsigneePhone   string          `json:"consignee_phone"`
	DeliveredBy      string          `json:"delivered_by"`
	DeliveredByPhone string          `json:"delivered_by_phone"`
	ReceivedBy       *string         `json:"received_by"`
	DeliveredAt      time.Time       `json:"delivered_at"`
	Notes            *string         `json:"notes"`
	Items            []ItemReportRow `json:"items"`
}

type ItemReportRow struct {
	ItemName          string `json:"item_name"`
	Quantity          int    `json:"quantity"`
	UnitOfMeasureCode string `json:"unit_of_measure_code"`
}

type Repository interface {
	CreateDeliveryNote(ctx context.Context, note *DeliveryNote, items []DeliveryNoteItem) (*DeliveryNote, []DeliveryNoteItem, error)
	GetDeliveryNoteByID(ctx context.Context, id uuid.UUID) (*DeliveryNote, []DeliveryNoteItem, error)
	ListDeliveryNotes(query query_params.QueryParams) ([]*DeliveryNote, int, error)
	DeleteDeliveryNote(ctx context.Context, id uuid.UUID) error
}
