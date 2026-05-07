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
	DeliveredByID  *uuid.UUID `json:"delivered_by_id"`
	DeliveredAt    time.Time  `json:"delivered_at"`
	Notes          *string    `json:"notes"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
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
	DeliveredByID  *uuid.UUID                      `json:"delivered_by_id"`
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
	DeliveredAt    time.Time          `json:"delivered_at"`
	Notes          *string            `json:"notes"`
	Items          []DeliveryNoteItem `json:"items"`
	CreatedAt      time.Time          `json:"created_at"`
	UpdatedAt      time.Time          `json:"updated_at"`
}

type ReportRow struct {
	Name             string          `json:"name"`
	DeliveredBy      string          `json:"delivered_by"`
	DeliveredByPhone string          `json:"delivered_by_phone"`
	ConsigneeName    string          `json:"consignee_name"`
	ConsigneePhone   string          `json:"consignee_phone"`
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
