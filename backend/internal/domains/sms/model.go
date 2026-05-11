package sms

import (
	"encoding/json"

	"github.com/google/uuid"
)

type SMS struct {
	ManifestItemID uuid.UUID `json:"manifest_item_id"`
	Mobile         string    `json:"mobile"`
	Message        string    `json:"message"`
}

type smsMessage struct {
	Mobile  string `json:"mobile"`
	Message string `json:"message"`
}

type smsPayload struct {
	PartnerID string `json:"partnerID"`
	APIKey    string `json:"apikey"`
	Mobile    string `json:"mobile"`
	Message   string `json:"message"`
	Shortcode string `json:"shortcode"`
	PassType  string `json:"pass_type"`
}

type smsResult struct {
	ResponseCode        int             `json:"respose-code"`
	ResponseDescription string          `json:"response-description"`
	Mobile              json.RawMessage `json:"mobile"`
	MessageID           string          `json:"messageid"`
	NetworkID           int             `json:"networkid"`
}

type smsResponse struct {
	Responses []smsResult `json:"responses"`
}
