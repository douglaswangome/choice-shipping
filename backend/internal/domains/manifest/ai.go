package manifest

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"time"
)

type AIService struct{}

func NewAIService() (*AIService, error) {
	return &AIService{}, nil
}

func (o *AIService) ProcessPage(ctx context.Context, rawText string, pageNumber int) (*PageData, error) {
	fmt.Printf("\n--- PAGE %d VISION RAW TEXT ---\n%s\n---------------------------\n", pageNumber, rawText)

	// Step 1: text model structures it — this is where JSON compliance happens
	const maxAttempts = 3
	var lastErr error
	for i := 1; i <= maxAttempts; i++ {
		data, err := o.structureAsJSON(ctx, rawText, pageNumber)
		if err == nil {
			return data, nil
		}

		fmt.Printf("\n[WARNING] Page %d: Attempt %d/%d failed with error: %s\n", pageNumber, i, maxAttempts, err)

		lastErr = err
		if ctx.Err() != nil {
			return nil, ctx.Err()
		}
	}
	return nil, lastErr
}

func (o *AIService) structureAsJSON(ctx context.Context, rawText string, pageNumber int) (*PageData, error) {
	apiKey := os.Getenv("GROQ_API_KEY")
	if apiKey == "" {
		return nil, fmt.Errorf("GROQ_API_KEY is missing from environment")
	}

	requestBody := map[string]interface{}{
		//"model": "llama-3.3-70b-versatile",
		"model": "qwen/qwen3-32b",
		"messages": []map[string]string{
			{
				"role":    "system",
				"content": "You output only valid JSON. No explanation. No markdown. No code fences. Start with { and end with }.",
			},
			{
				"role":    "user",
				"content": fmt.Sprintf(jsonStructuringPrompt, rawText),
			},
		},
		"response_format": map[string]string{"type": "json_object"}, // Forces strict JSON
		"temperature":     0,
	}

	jsonValue, _ := json.Marshal(requestBody)
	req, err := http.NewRequestWithContext(ctx, "POST", "https://api.groq.com/openai/v1/chat/completions", bytes.NewBuffer(jsonValue))
	if err != nil {
		return nil, err
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+apiKey)

	client := &http.Client{Timeout: 30 * time.Second} // Will finish in 2 seconds anyway!
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("groq api request failed: %w", err)
	}
	defer func(Body io.ReadCloser) {
		err := Body.Close()
		if err != nil {
			return
		}
	}(resp.Body)

	if resp.StatusCode != 200 {
		bodyBytes, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("groq returned status %d: %s", resp.StatusCode, string(bodyBytes))
	}

	// Parse the OpenAI/Groq compatible response
	var response struct {
		Choices []struct {
			Message struct {
				Content string `json:"content"`
			} `json:"message"`
		} `json:"choices"`
	}

	if err := json.NewDecoder(resp.Body).Decode(&response); err != nil {
		return nil, err
	}

	if len(response.Choices) == 0 {
		return nil, fmt.Errorf("no choices returned from api")
	}

	return parseAIResponse(response.Choices[0].Message.Content, pageNumber)
}

func parseAIResponse(raw string, pageNumber int) (*PageData, error) {
	cleaned := stripThinkingBlock(raw)
	cleaned = stripMarkdownFences(cleaned) // In case of nested fences

	fmt.Printf("\n--- PAGE %d TEXT MODEL JSON ---\n%s\n---------------------------\n", pageNumber, cleaned)

	if strings.TrimSpace(cleaned) == "" {
		return nil, fmt.Errorf(
			"page %d: ollama returned an empty response after stripping thinking block.\nRaw response:\n%s",
			pageNumber, raw,
		)
	}

	var response struct {
		Header *Header                 `json:"header"`
		Items  []ExtractedManifestItem `json:"items"`
	}

	if err := json.Unmarshal([]byte(cleaned), &response); err != nil {
		return nil, fmt.Errorf(
			"page %d: JSON parse failed.\nRaw Ollama response:\n%s\nError: %w",
			pageNumber, raw, err,
		)
	}

	return &PageData{
		PageNumber: pageNumber,
		Header:     response.Header,
		Items:      response.Items,
	}, nil
}

func stripThinkingBlock(s string) string {
	const openTag = "<think>"
	const closeTag = "</think>"

	for {
		// Find the opening tag
		start := strings.Index(s, openTag)
		if start == -1 {
			break // no thinking block present
		}

		end := strings.Index(s, closeTag)
		if end == -1 {
			s = s[:start]
			break
		}

		s = s[:start] + s[end+len(closeTag):]
	}

	return strings.TrimSpace(s)
}

func stripMarkdownFences(s string) string {
	s = trimSpace(s)
	if len(s) > 7 && s[:7] == "```json" {
		s = s[7:]
		if idx := lastIndex(s, "```"); idx != -1 {
			s = s[:idx]
		}
	} else if len(s) > 3 && s[:3] == "```" {
		s = s[3:]
		if idx := lastIndex(s, "```"); idx != -1 {
			s = s[:idx]
		}
	}
	return trimSpace(s)
}

func trimSpace(s string) string {
	start, end := 0, len(s)
	for start < end && (s[start] == ' ' || s[start] == '\n' || s[start] == '\r' || s[start] == '\t') {
		start++
	}
	for end > start && (s[end-1] == ' ' || s[end-1] == '\n' || s[end-1] == '\r' || s[end-1] == '\t') {
		end--
	}
	return s[start:end]
}

func lastIndex(s, substr string) int {
	idx := -1
	for i := 0; i <= len(s)-len(substr); i++ {
		if s[i:i+len(substr)] == substr {
			idx = i
		}
	}
	return idx
}

const jsonStructuringPrompt = `You are a strict data extraction AI. Convert the raw shipping manifest text into the required JSON structure.

CRITICAL RULES:
1. SKIP HEADERS: Ignore the column headers ("HB/L", "Marks", "Shipping Order", "Shipper", etc.).
2. MARKS vs SHIPPING ORDERS: 
   - Marks are usually names/places (e.g., "FLABKENYA,ABIGAEL,FLAB,KENYA" or "WALTER").
   - Shipping Orders are strictly alphanumeric codes (e.g., "260103079E", "260203452Y"). Do not put names in the shipping orders array!
3. STITCH FRAGMENTS: Reconstruct broken text. "26010315\n1E" -> "260103151E".
4. PARSING GOODS: Goods always appear in the format "NAME(QTY UOM)" or similar. 
   - Example: "TILE(6PLT)" MUST be parsed as -> name: "TILE", quantity: 6, unit_of_measure: "PLT".
   - Example: "ACCESSORY(11\nC\nTN)" MUST be parsed as -> name: "ACCESSORY", quantity: 11, unit_of_measure: "CTN".
5. SHIPPER & CONSIGNEE: Often formatted as "NAME (PHONE)". Extract them separately.
   - PHONE NUMBER FORMAT: You MUST format all 'contact' fields to strictly start with a '+' followed only by digits (e.g., "+254712345678" or "+8613800000000"). Strip out all spaces, dashes, parentheses, and letters. If a country code is present without the '+', add the '+' at the beginning.
6. AMOUNT vs DEPOSIT: The raw text often duplicates the total amount (e.g., "188 7270 KSH 1887270"). DO NOT extract the duplicate total as a deposit. Only extract a 'deposit' if there is a uniquely separate, distinct value (e.g., a smaller partial amount, or a percentage like "30" or "50%") clearly intended as a deposit. Otherwise, default to 0.0.

RAW TEXT:
%s

REQUIRED JSON STRUCTURE:
{
  "header": { "name": "string", "groupage": true, "remarks": null, "date": "YYYY-MM-DD" },
  "items": [
    {
      "hbl": "string",
      "marks": "string",
      "shipping_orders": ["string"],
      "shipper": { "name": "string", "contact": "string" },
      "goods": [{ "name": "string", "quantity": 0.0, "unit_of_measure": "string" }],
      "quantity": 0.0,
      "cbm": 0.0,
      "weight": 0.0,
      "consignee": { "name": "string", "contact": "string" },
      "destination_port": { "city": "string", "country": "string" },
      "amount": 0.0,
      "deposit": 0.0,
      "need_delivery": false,
      "remarks": "string or null"
    }
  ]
}

Respond ONLY with valid JSON.`
