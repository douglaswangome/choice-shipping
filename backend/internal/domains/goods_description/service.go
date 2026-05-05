package goods_description

import "github.com/google/uuid"

func NewGoodsDescription(manifestItemID uuid.UUID, name string, quantity int, unitOfMeasureCode string) (*GoodsDescription, error) {
	goodsDescription := &GoodsDescription{
		ManifestItemID:    manifestItemID,
		Name:              name,
		Quantity:          quantity,
		UnitOfMeasureCode: unitOfMeasureCode,
	}

	err := goodsDescription.ValidateGoodsDescription()
	if err != nil {
		return nil, err
	}

	return goodsDescription, nil
}
