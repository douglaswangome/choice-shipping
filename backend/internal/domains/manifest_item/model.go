package manifest_item

import (
	"context"
	"database/sql"
	"errors"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type ManifestItem struct {
	ID             uuid.UUID       `json:"id"`
	ManifestID     uuid.UUID       `json:"manifest_id"`
	HBL            string          `json:"hbl"`
	Marks          string          `json:"marks"`
	ShippingOrders []string        `json:"shipping_orders"`
	ForceShipper   bool            `json:"force_shipper"`
	ShipperID      uuid.UUID       `json:"shipper_id"`
	Quantity       decimal.Decimal `json:"quantity"`
	CBM            decimal.Decimal `json:"cbm"`
	Weight         decimal.Decimal `json:"weight"`
	ForceConsignee bool            `json:"force_consignee"`
	ConsigneeID    uuid.UUID       `json:"consignee_id"`
	DestPortID     uuid.UUID       `json:"dest_port_id"`
	Amount         decimal.Decimal `json:"amount"`
	Deposit        decimal.Decimal `json:"deposit"`
	NeedDelivery   bool            `json:"need_delivery"`
	Remarks        *string         `json:"remarks"`
	DeliveryStatus string          `json:"delivery_status"`
	MessageStatus  string          `json:"message_status"`
}

func (m *ManifestItem) ValidateManifestItem() error {
	zero := decimal.Zero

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
	if !m.Quantity.GreaterThan(zero) {
		return errors.New("quantity is required")
	}
	if !m.CBM.GreaterThan(zero) {
		return errors.New("cbm is required")
	}
	if !m.Weight.GreaterThan(zero) {
		return errors.New("weight is required")
	}
	if m.Amount.LessThan(zero) {
		return errors.New("amount cannot be negative")
	}
	if m.Deposit.LessThan(zero) {
		return errors.New("deposit cannot be negative")
	}

	return nil
}

type CreateManifestItemRequest struct {
	ManifestID     uuid.UUID       `json:"manifest_id"`
	HBL            string          `json:"hbl"`
	Marks          string          `json:"marks"`
	ShippingOrders []string        `json:"shipping_orders"`
	ShipperID      uuid.UUID       `json:"shipper_id"`
	Quantity       decimal.Decimal `json:"quantity"`
	CBM            decimal.Decimal `json:"cbm"`
	Weight         decimal.Decimal `json:"weight"`
	ConsigneeID    uuid.UUID       `json:"consignee_id"`
	DestPortID     uuid.UUID       `json:"dest_port_id"`
	Amount         decimal.Decimal `json:"amount"`
	Deposit        decimal.Decimal `json:"deposit"`
	NeedDelivery   bool            `json:"need_delivery"`
	Remarks        *string         `json:"remarks"`
}

type Response struct {
	ID             uuid.UUID       `json:"id"`
	ManifestID     uuid.UUID       `json:"manifest_id"`
	HBL            string          `json:"hbl"`
	Marks          string          `json:"marks"`
	ShippingOrders []string        `json:"shipping_orders"`
	ForceShipper   bool            `json:"force_shipper"`
	ShipperID      uuid.UUID       `json:"shipper_id"`
	Quantity       decimal.Decimal `json:"quantity"`
	CBM            decimal.Decimal `json:"cbm"`
	Weight         decimal.Decimal `json:"weight"`
	ForceConsignee bool            `json:"force_consignee"`
	ConsigneeID    uuid.UUID       `json:"consignee_id"`
	DestPortID     uuid.UUID       `json:"dest_port_id"`
	Amount         decimal.Decimal `json:"amount"`
	Deposit        decimal.Decimal `json:"deposit"`
	NeedDelivery   bool            `json:"need_delivery"`
	Remarks        *string         `json:"remarks"`
	DeliveryStatus string          `json:"delivery_status"`
	MessageStatus  string          `json:"message_status"`
}

type ReportRow struct {
	HBL   string `json:"hbl"`
	Marks string `json:"marks"`
}

type Repository interface {
	CreateManifestItem(ctx context.Context, manifestItem *ManifestItem) (*ManifestItem, error)
	CreateManifestItemTx(tx *sql.Tx, manifestItem *ManifestItem) (*ManifestItem, error)
	GetManifestItemByID(id uuid.UUID) (*ManifestItem, error)
	UpdateDeliveryStatusTx(ctx context.Context, tx *sql.Tx, id uuid.UUID, status string) error
	UpdateMessageStatus(ctx context.Context, id uuid.UUID, status string) error
	ListManifestItems(query query_params.QueryParams) ([]*ManifestItem, int, error)
	ListAllManifestItems() ([]*ManifestItem, error)
}
