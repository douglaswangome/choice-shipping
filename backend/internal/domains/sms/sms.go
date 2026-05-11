package sms

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"strconv"

	"github.com/douglaswangome/choice_shipping/backend/internal/domains/manifest_item"
	"github.com/google/uuid"
)

type MessagingService struct {
	ManifestItemRepo manifest_item.Repository
}

func NewMessagingService(manifestItemRepo manifest_item.Repository) *MessagingService {
	return &MessagingService{
		ManifestItemRepo: manifestItemRepo,
	}
}

// SendMessage sends a single SMS and updates its status in the DB.
// Looping over multiple SMS is handled by the caller (frontend).
func (ms *MessagingService) SendMessage(ctx context.Context, sms SMS) error {
	if ctx == nil {
		ctx = context.Background()
	}
	apiKey := os.Getenv("TEXT_API_KEY")
	partnerID := os.Getenv("TEXT_PARTNER_ID")
	shortcode := os.Getenv("TEXT_SHORTCODE")
	baseURL := os.Getenv("TEXT_URL")
	textURL := baseURL + "/sendsms/"

	// ── Build payload ─────────────────────────────────────────────
	payload := smsPayload{
		PartnerID: partnerID,
		APIKey:    apiKey,
		Mobile:    sms.Mobile,
		Message:   sms.Message,
		Shortcode: shortcode,
		PassType:  "plain",
	}

	body, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("failed to marshal payload: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, textURL, bytes.NewBuffer(body))
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to send request: %w", err)
	}
	defer resp.Body.Close()

	// ── Log raw response for debugging ───────────────────────────
	rawBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return fmt.Errorf("failed to read response body: %w", err)
	}
	log.Printf("Celcom response for %s: %s", sms.Mobile, string(rawBody))

	// ── Decode response ───────────────────────────────────────────
	var response smsResponse
	if err := json.Unmarshal(rawBody, &response); err != nil {
		return fmt.Errorf("failed to decode response: %w", err)
	}

	if len(response.Responses) == 0 {
		return fmt.Errorf("celcom returned empty responses for %s", sms.Mobile)
	}

	result := response.Responses[0]

	// ── Determine status ──────────────────────────────────────────
	status := "failed"
	if result.ResponseCode == 200 {
		status = "sent"
	}

	// ── Update DB ─────────────────────────────────────────────────
	if sms.ManifestItemID != uuid.Nil {
		if err := ms.ManifestItemRepo.UpdateMessageStatus(ctx, sms.ManifestItemID, status); err != nil {
			return fmt.Errorf("failed to update status for item %s: %w", sms.ManifestItemID, err)
		}
	}

	if status == "failed" {
		return fmt.Errorf("celcom rejected message to %s: code=%d desc=%s",
			formatMobile(result.Mobile), result.ResponseCode, result.ResponseDescription,
		)
	}

	return nil
}

func formatMobile(raw json.RawMessage) string {
	if len(raw) == 0 {
		return ""
	}
	var asString string
	if err := json.Unmarshal(raw, &asString); err == nil {
		return asString
	}
	var asNumber json.Number
	if err := json.Unmarshal(raw, &asNumber); err == nil {
		return asNumber.String()
	}
	return strconv.QuoteToASCII(string(raw))
}
