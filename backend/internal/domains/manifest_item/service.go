package manifest_item

import (
	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

func NewManifestItem(
	manifestID uuid.UUID,
	hbl string,
	marks string,
	shippingOrders []string,
	shipperID uuid.UUID,
	quantity decimal.Decimal,
	cbm decimal.Decimal,
	weight decimal.Decimal,
	consigneeID uuid.UUID,
	destPortID uuid.UUID,
	amount decimal.Decimal,
	deposit decimal.Decimal,
	needDelivery bool,
	remarks *string,
) (*ManifestItem, error) {
	manifestItem := &ManifestItem{
		ManifestID:     manifestID,
		HBL:            hbl,
		Marks:          marks,
		ShippingOrders: shippingOrders,
		ShipperID:      shipperID,
		Quantity:       quantity,
		CBM:            cbm,
		Weight:         weight,
		ConsigneeID:    consigneeID,
		DestPortID:     destPortID,
		Amount:         amount,
		Deposit:        deposit,
		NeedDelivery:   needDelivery,
		Remarks:        remarks,
	}

	err := manifestItem.ValidateManifestItem()
	if err != nil {
		return nil, err
	}

	return manifestItem, nil
}
