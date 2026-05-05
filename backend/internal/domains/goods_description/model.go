package goods_description

import (
	"database/sql"
	"errors"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type GoodsDescription struct {
	ID                uuid.UUID `json:"id"`
	ManifestItemID    uuid.UUID `json:"manifestItemId"`
	Name              string    `json:"name"`
	Quantity          int       `json:"quantity"`
	UnitOfMeasureCode string    `json:"unitOfMeasureCode"`
	DeliveredQuantity int       `json:"deliveredQuantity"`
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
	ManifestItemID    uuid.UUID `json:"manifestItemId"`
	Name              string    `json:"name"`
	Quantity          int       `json:"quantity"`
	UnitOfMeasureCode string    `json:"unitOfMeasureCode"`
	DeliveredQuantity int       `json:"deliveredQuantity"`
}

type Response struct {
	ID                uuid.UUID `json:"id"`
	ManifestItemID    uuid.UUID `json:"manifestItemId"`
	Name              string    `json:"name"`
	Quantity          int       `json:"quantity"`
	UnitOfMeasureCode string    `json:"unitOfMeasureCode"`
	DeliveredQuantity int       `json:"deliveredQuantity"`
}

type ReportRow struct {
	Name              string `json:"name"`
	Quantity          int    `json:"quantity"`
	UnitOfMeasureCode string `json:"unitOfMeasureCode"`
	DeliveredQuantity int    `json:"deliveredQuantity"`
}

type Repository interface {
	CreateGoodsDescription(goodsDescription *GoodsDescription) (*GoodsDescription, error)
	CreateGoodsDescriptionTx(tx *sql.Tx, goodsDescription *GoodsDescription) (*GoodsDescription, error)
	GetGoodsDescriptionByID(id uuid.UUID) (*GoodsDescription, error)
	ListGoodsDescriptions(query query_params.QueryParams) ([]*GoodsDescription, int, error)
	ListAllGoodsDescriptions() ([]*GoodsDescription, error)
}
