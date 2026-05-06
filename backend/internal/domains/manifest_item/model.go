package manifest_item

import (
	"context"
	"database/sql"
	"errors"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type ManifestItem struct {
	ID             uuid.UUID `json:"id"`
	ManifestID     uuid.UUID `json:"manifest_id"`
	HBL            string    `json:"hbl"`
	Marks          string    `json:"marks"`
	ShippingOrders []string  `json:"shipping_orders"`
	ForceShipper   bool      `json:"force_shipper"`
	ShipperID      uuid.UUID `json:"shipper_id"`
	Quantity       float64   `json:"quantity"`
	CBM            float64   `json:"cbm"`
	Weight         float64   `json:"weight"`
	ForceConsignee bool      `json:"force_consignee"`
	ConsigneeID    uuid.UUID `json:"consignee_id"`
	DestPortID     uuid.UUID `json:"dest_port_id"`
	Amount         float64   `json:"amount"`
	Deposit        float64   `json:"deposit"`
	NeedDelivery   bool      `json:"need_delivery"`
	Remarks        *string   `json:"remarks"`
	DeliveryStatus string    `json:"delivery_status"`
	MessageStatus  string    `json:"message_status"`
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
	ManifestID     uuid.UUID `json:"manifest_id"`
	HBL            string    `json:"hbl"`
	Marks          string    `json:"marks"`
	ShippingOrders []string  `json:"shipping_orders"`
	ShipperID      uuid.UUID `json:"shipper_id"`
	Quantity       float64   `json:"quantity"`
	CBM            float64   `json:"cbm"`
	Weight         float64   `json:"weight"`
	ConsigneeID    uuid.UUID `json:"consignee_id"`
	DestPortID     uuid.UUID `json:"dest_port_id"`
	Amount         float64   `json:"amount"`
	Deposit        float64   `json:"deposit"`
	NeedDelivery   bool      `json:"need_delivery"`
	Remarks        *string   `json:"remarks"`
}

type Response struct {
	ID             uuid.UUID `json:"id"`
	ManifestID     uuid.UUID `json:"manifest_id"`
	HBL            string    `json:"hbl"`
	Marks          string    `json:"marks"`
	ShippingOrders []string  `json:"shipping_orders"`
	ForceShipper   bool      `json:"force_shipper"`
	ShipperID      uuid.UUID `json:"shipper_id"`
	Quantity       float64   `json:"quantity"`
	CBM            float64   `json:"cbm"`
	Weight         float64   `json:"weight"`
	ForceConsignee bool      `json:"force_consignee"`
	ConsigneeID    uuid.UUID `json:"consignee_id"`
	DestPortID     uuid.UUID `json:"dest_port_id"`
	Amount         float64   `json:"amount"`
	Deposit        float64   `json:"deposit"`
	NeedDelivery   bool      `json:"need_delivery"`
	Remarks        *string   `json:"remarks"`
	DeliveryStatus string    `json:"delivery_status"`
	MessageStatus  string    `json:"message_status"`
}

type ReportRow struct {
	HBL   string `json:"hbl"`
	Marks string `json:"marks"`
}

type Repository interface {
	CreateManifestItem(manifestItem *ManifestItem) (*ManifestItem, error)
	CreateManifestItemTx(tx *sql.Tx, manifestItem *ManifestItem) (*ManifestItem, error)
	GetManifestItemByID(id uuid.UUID) (*ManifestItem, error)
	UpdateDeliveryStatus(ctx context.Context, id uuid.UUID, status string) error
	UpdateMessageStatus(ctx context.Context, id uuid.UUID, status string) error
	ListManifestItems(query query_params.QueryParams) ([]*ManifestItem, int, error)
	ListAllManifestItems() ([]*ManifestItem, error)
}
