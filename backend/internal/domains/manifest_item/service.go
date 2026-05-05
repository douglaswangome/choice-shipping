package manifest_item

import "github.com/google/uuid"

func NewManifestItem(
	manifestID uuid.UUID,
	hbl string,
	marks string,
	shippingOrders []string,
	shipperID uuid.UUID,
	quantity float64,
	cbm float64,
	weight float64,
	consigneeID uuid.UUID,
	destPortID uuid.UUID,
	amount float64,
	deposit float64,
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
