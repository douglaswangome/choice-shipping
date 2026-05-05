package manifest_item

import (
	"database/sql"
	"errors"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type ManifestItem struct {
	ID             uuid.UUID `json:"id"`
	ManifestID     uuid.UUID `json:"manifestId"`
	HBL            string    `json:"hbl"`
	Marks          string    `json:"marks"`
	ShippingOrders []string  `json:"shippingOrders"`
	ForceShipper   bool      `json:"forceShipper"`
	ShipperID      uuid.UUID `json:"shipperId"`
	Quantity       float64   `json:"quantity"`
	CBM            float64   `json:"cbm"`
	Weight         float64   `json:"weight"`
	ForceConsignee bool      `json:"forceConsignee"`
	ConsigneeID    uuid.UUID `json:"consigneeId"`
	DestPortID     uuid.UUID `json:"destPortId"`
	Amount         float64   `json:"amount"`
	Deposit        float64   `json:"deposit"`
	NeedDelivery   bool      `json:"needDelivery"`
	Remarks        *string   `json:"remarks"`
	DeliveryStatus string    `json:"deliveryStatus"`
	MessageStatus  string    `json:"messageStatus"`
}

func (m *ManifestItem) ValidateManifestItem() error {
	if m.ManifestID == uuid.Nil {
		return errors.New("manifest id is required")
	}
	if m.HBL == "" {
		return errors.New("hbl is required")
	}
	if m.Marks == "" {
		return errors.New("marks is required")
	}
	if m.ShipperID == uuid.Nil {
		return errors.New("shipper id is required")
	}
	if m.ConsigneeID == uuid.Nil {
		return errors.New("consignee id is required")
	}
	if m.DestPortID == uuid.Nil {
		return errors.New("destination port id is required")
	}
	if m.Quantity <= 0 {
		return errors.New("quantity is required")
	}
	if m.CBM <= 0 {
		return errors.New("cbm is required")
	}
	if m.Weight <= 0 {
		return errors.New("weight is required")
	}
	if m.Amount < 0 {
		return errors.New("amount cannot be negative")
	}
	if m.Deposit < 0 {
		return errors.New("deposit cannot be negative")
	}

	return nil
}

type CreateManifestItemRequest struct {
	ManifestID     uuid.UUID `json:"manifestId"`
	HBL            string    `json:"hbl"`
	Marks          string    `json:"marks"`
	ShippingOrders []string  `json:"shippingOrders"`
	ShipperID      uuid.UUID `json:"shipperId"`
	Quantity       float64   `json:"quantity"`
	CBM            float64   `json:"cbm"`
	Weight         float64   `json:"weight"`
	ConsigneeID    uuid.UUID `json:"consigneeId"`
	DestPortID     uuid.UUID `json:"destPortId"`
	Amount         float64   `json:"amount"`
	Deposit        float64   `json:"deposit"`
	NeedDelivery   bool      `json:"needDelivery"`
	Remarks        *string   `json:"remarks"`
}

type Response struct {
	ID             uuid.UUID `json:"id"`
	ManifestID     uuid.UUID `json:"manifestId"`
	HBL            string    `json:"hbl"`
	Marks          string    `json:"marks"`
	ShippingOrders []string  `json:"shippingOrders"`
	ForceShipper   bool      `json:"forceShipper"`
	ShipperID      uuid.UUID `json:"shipperId"`
	Quantity       float64   `json:"quantity"`
	CBM            float64   `json:"cbm"`
	Weight         float64   `json:"weight"`
	ForceConsignee bool      `json:"forceConsignee"`
	ConsigneeID    uuid.UUID `json:"consigneeId"`
	DestPortID     uuid.UUID `json:"destPortId"`
	Amount         float64   `json:"amount"`
	Deposit        float64   `json:"deposit"`
	NeedDelivery   bool      `json:"needDelivery"`
	Remarks        *string   `json:"remarks"`
	DeliveryStatus string    `json:"deliveryStatus"`
	MessageStatus  string    `json:"messageStatus"`
}

type ReportRow struct {
	HBL   string `json:"hbl"`
	Marks string `json:"marks"`
}

type Repository interface {
	CreateManifestItem(manifestItem *ManifestItem) (*ManifestItem, error)
	CreateManifestItemTx(tx *sql.Tx, manifestItem *ManifestItem) (*ManifestItem, error)
	GetManifestItemByID(id uuid.UUID) (*ManifestItem, error)
	ListManifestItems(query query_params.QueryParams) ([]*ManifestItem, int, error)
	ListAllManifestItems() ([]*ManifestItem, error)
}
