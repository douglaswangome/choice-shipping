package sms

import (
	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type SMS struct {
	ManifestItemID uuid.UUID `json:"manifest_item_id"`
	Phone          string    `json:"phone"`
	Message        string    `json:"message"`
}

type smsMessage struct {
	Phone   string `json:"phone"`
	Message string `json:"message"`
}

type smsPayload struct {
	APIKey   string       `json:"api_key"`
	SenderID string       `json:"sender_id"`
	Messages []smsMessage `json:"messages"`
}

type smsResult struct {
	StatusCode  string          `json:"status_code"`
	StatusDesc  string          `json:"status_desc"`
	MessageId   string          `json:"message_id"`
	Phone       string          `json:"phone"`
	MessageCost decimal.Decimal `json:"message_cost"`
}
