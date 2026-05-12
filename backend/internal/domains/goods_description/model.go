package goods_description

import (
	"context"
	"database/sql"
	"errors"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type GoodsDescription struct {
	ID                uuid.UUID `json:"id"`
	ManifestItemID    uuid.UUID `json:"manifest_item_id"`
	Name              string    `json:"name"`
	Quantity          int       `json:"quantity"`
	UnitOfMeasureCode string    `json:"unit_of_measure_code"`
	DeliveredQuantity int       `json:"delivered_quantity"`
}

func (g *GoodsDescription) ValidateGoodsDescription() error {
	if g.ManifestItemID == uuid.Nil {
		return errors.New("manifest item id is required")
	}
	if g.Name == "" {
		return errors.New("goods description name is required")
	}
	if g.Quantity < 1 {
		return errors.New("goods description quantity is required")
	}
	if g.UnitOfMeasureCode == "" {
		return errors.New("unit of measure code is required")
	}
	if g.DeliveredQuantity < 0 {
		return errors.New("delivered quantity cannot be negative")
	}

	return nil
}

type CreateGoodsDescriptionRequest struct {
	ManifestItemID    uuid.UUID `json:"manifest_item_id"`
	Name              string    `json:"name"`
	Quantity          int       `json:"quantity"`
	UnitOfMeasureCode string    `json:"unit_of_measure_code"`
	DeliveredQuantity int       `json:"delivered_quantity"`
}

type Response struct {
	ID                uuid.UUID `json:"id"`
	ManifestItemID    uuid.UUID `json:"manifest_item_id"`
	Name              string    `json:"name"`
	Quantity          int       `json:"quantity"`
	UnitOfMeasureCode string    `json:"unit_of_measure_code"`
	DeliveredQuantity int       `json:"delivered_quantity"`
}

type ReportRow struct {
	Name              string `json:"name"`
	Quantity          int    `json:"quantity"`
	UnitOfMeasureCode string `json:"unit_of_measure_code"`
	DeliveredQuantity int    `json:"delivered_quantity"`
}

type Repository interface {
	CreateGoodsDescription(ctx context.Context, goodsDescription *GoodsDescription) (*GoodsDescription, error)
	CreateGoodsDescriptionTx(tx *sql.Tx, goodsDescription *GoodsDescription) (*GoodsDescription, error)
	GetGoodsDescriptionByID(id uuid.UUID) (*GoodsDescription, error)
	UpdateDeliveryQuantityTx(ctx context.Context, tx *sql.Tx, id uuid.UUID, deliveredQuantity int) error
	ListGoodsDescriptions(query query_params.QueryParams) ([]*GoodsDescription, int, error)
	ListAllGoodsDescriptions() ([]*GoodsDescription, error)
}
