package sms

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"

	"github.com/douglaswangome/choice_shipping/backend/internal/domains/manifest_item"
)

type MessagingService struct {
	ManifestItemRepo manifest_item.Repository
}

func NewMessagingService(manifestItemRepo manifest_item.Repository) *MessagingService {
	return &MessagingService{
		ManifestItemRepo: manifestItemRepo,
	}
}

func (ms *MessagingService) SendMessage(ctx context.Context, smsList []SMS) error {
	apiKey := os.Getenv("BLESSED_TEXT_API_KEY")
	senderID := os.Getenv("BLESSED_TEXT_SENDER_ID")
	baseURL := os.Getenv("BLESSED_TEXT_URL")

	// Build API payload
	messages := make([]smsMessage, len(smsList))
	for i, sms := range smsList {
		messages[i] = smsMessage{
			Phone:   sms.Phone,
			Message: sms.Message,
		}
	}

	payload := smsPayload{
		APIKey:   apiKey,
		SenderID: senderID,
		Messages: messages,
	}

	body, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("failed to marshal payload: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, "POST", baseURL+"/sendsms", bytes.NewBuffer(body))
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := (&http.Client{}).Do(req)
	if err != nil {
		return fmt.Errorf("failed to send request: %w", err)
	}
	defer resp.Body.Close()

	var results []smsResult
	if err := json.NewDecoder(resp.Body).Decode(&results); err != nil {
		return fmt.Errorf("failed to decode response: %w", err)
	}

	// Build phone -> SMS map for quick lookup
	phoneToSMS := make(map[string]SMS, len(smsList))
	for _, sms := range smsList {
		phoneToSMS[sms.Phone] = sms
	}

	for _, result := range results {
		sms, ok := phoneToSMS[result.Phone]
		if !ok {
			continue
		}

		status := "failed"
		if result.StatusCode == "1000" {
			status = "sent"
		}

		if err := ms.ManifestItemRepo.UpdateMessageStatus(ctx, sms.ManifestItemID, status); err != nil {
			return fmt.Errorf("failed to update message status for item %s: %w", sms.ManifestItemID, err)
		}
	}

	return nil
}
