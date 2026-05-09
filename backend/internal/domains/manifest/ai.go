package manifest

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strconv"
	"strings"
	_ "sync"
	"time"
)

// =========================================================================
// 1. HTTP HANDLER LOGIC (STREAMING)
// =========================================================================

// ProcessManifestStream processes pages and streams real-time updates via SSE.
func (h *Handler) ProcessManifestStream(streamCtx context.Context, sse *SSEWriter, pagesText []string, totalPages int) {
	processedPages := 0
	skippedPages := 0

	// =========================================================================
	// FREE TIER LOGIC (RUN THIS NOW)
	// Processes pages sequentially. The AIService automatically sleeps on 429s.
	// =========================================================================

	for i, text := range pagesText {
		pageNumber := i + 1

		// 2-minute timeout per page just in case of heavy rate limiting
		pageCtx, cancelPage := context.WithTimeout(streamCtx, 2*time.Minute)

		pageData, err := h.AI.ProcessPage(pageCtx, text, pageNumber)
		cancelPage()

		if err != nil {
			h.Logger.Printf("[ERROR] Page %d failed: %v", pageNumber, err)
			skippedPages++

			// Stream the error to the frontend so the user knows this page failed
			_ = sse.Send(SSEEventError, SSEErrorEvent{
				Type:       SSEEventError,
				PageNumber: pageNumber,
				TotalPages: totalPages,
				Message:    err.Error(),
			})
			continue
		}

		processedPages++

		// Stream the successful page back to the frontend instantly
		if err := sse.Send(SSEEventPage, SSEPageEvent{
			Type:       SSEEventPage,
			TotalPages: totalPages,
			Data:       pageData,
		}); err != nil {
			h.Logger.Printf("client disconnected — stopping stream")
			return // Exit immediately if the client closed the browser
		}
	}

	// Stream the final "Done" event with a summary
	_ = sse.Send(SSEEventDone, SSEDoneEvent{
		Type:           SSEEventDone,
		TotalPages:     totalPages,
		ProcessedPages: processedPages,
		SkippedPages:   skippedPages,
	})

	// =========================================================================
	// PAID TIER / PRODUCTION LOGIC (COMMENTED OUT - USE WHEN YOU UPGRADE)
	// Fires all pages concurrently using Goroutines.
	// =========================================================================
	/*
		var wg sync.WaitGroup
		type pageResult struct {
			PageNumber int
			Data       *PageData
			Err        error
		}
		resultsChan := make(chan pageResult, totalPages)

		// Fire all requests at the exact same time
		for i, text := range pagesText {
			wg.Add(1)
			go func(pageNumber int, pageText string) {
				defer wg.Done()
				pageCtx, cancelPage := context.WithTimeout(streamCtx, 30*time.Second)
				defer cancelPage()

				data, err := h.AI.ProcessPage(pageCtx, pageText, pageNumber)
				resultsChan <- pageResult{PageNumber: pageNumber, Data: data, Err: err}
			}(i+1, text)
		}

		// Wait for them all to finish in the background
		go func() {
			wg.Wait()
			close(resultsChan)
		}()

		// Stream them to the frontend as they complete
		for res := range resultsChan {
			if res.Err != nil {
				h.Logger.Printf("[ERROR] Page %d failed: %v", res.PageNumber, res.Err)
				skippedPages++
				_ = sse.Send(SSEEventError, SSEErrorEvent{
					Type:       SSEEventError,
					PageNumber: res.PageNumber,
					TotalPages: totalPages,
					Message:    res.Err.Error(),
				})
				continue
			}

			processedPages++

			// Stream the successful page back to the frontend instantly
			if err := sse.Send(SSEEventPage, SSEPageEvent{
				Type:       SSEEventPage,
				TotalPages: totalPages,
				Data:       res.Data,
			}); err != nil {
				h.Logger.Printf("client disconnected — stopping stream")
				return // Exit immediately if the client closed the browser
			}
		}

		// Stream the final "Done" event with a summary
		_ = sse.Send(SSEEventDone, SSEDoneEvent{
			Type:           SSEEventDone,
			TotalPages:     totalPages,
			ProcessedPages: processedPages,
			SkippedPages:   skippedPages,
		})
	*/
}

// =========================================================================
// 2. AI SERVICE & RATE LIMIT LOGIC
// =========================================================================

type AIService struct{}

func NewAIService() (*AIService, error) {
	return &AIService{}, nil
}

func (o *AIService) ProcessPage(ctx context.Context, rawText string, pageNumber int) (*PageData, error) {
	fmt.Printf("\n--- PAGE %d VISION RAW TEXT ---\n%s\n---------------------------\n", pageNumber, rawText)

	// Delegate the extraction and rate-limit retry logic to structureAsJSON
	return o.structureAsJSON(ctx, rawText, pageNumber)
}

//func (o *AIService) structureAsJSON(ctx context.Context, rawText string, pageNumber int) (*PageData, error) {
//	apiKey := os.Getenv("GROQ_API_KEY")
//	if apiKey == "" {
//		return nil, fmt.Errorf("GROQ_API_KEY is missing from environment")
//	}
//
//	const maxAttempts = 5
//	var lastErr error
//	client := &http.Client{Timeout: 60 * time.Second}
//
//	for attempt := 1; attempt <= maxAttempts; attempt++ {
//		requestBody := map[string]interface{}{
//			"model": "qwen/qwen3-32b",
//			"messages": []map[string]string{
//				{
//					"role":    "system",
//					"content": "You output only valid JSON. No explanation. No markdown. No code fences. Start with { and end with }.",
//				},
//				{
//					"role":    "user",
//					"content": fmt.Sprintf(jsonStructuringPrompt, rawText),
//				},
//			},
//			"response_format": map[string]string{"type": "json_object"}, // Forces strict JSON
//			"temperature":     0,
//			"max_tokens":      4096,
//		}
//
//		jsonValue, _ := json.Marshal(requestBody)
//		req, err := http.NewRequestWithContext(ctx, "POST", "https://api.groq.com/openai/v1/chat/completions", bytes.NewBuffer(jsonValue))
//		if err != nil {
//			return nil, err
//		}
//
//		req.Header.Set("Content-Type", "application/json")
//		req.Header.Set("Authorization", "Bearer "+apiKey)
//
//		resp, err := client.Do(req)
//		if err != nil {
//			lastErr = fmt.Errorf("groq api request failed: %w", err)
//			fmt.Printf("\n[WARNING] Page %d: Network error (Attempt %d/%d): %v\n", pageNumber, attempt, maxAttempts, err)
//			time.Sleep(time.Second * 2)
//			continue
//		}
//
//		// -------------------------------------------------------------
//		// DYNAMIC WAITING: Wait for Tokens to Refresh on 429
//		// -------------------------------------------------------------
//		if resp.StatusCode == http.StatusTooManyRequests {
//			waitTime := time.Second * 5 // Default fallback
//
//			// Read headers from Groq telling us exactly how long to wait
//			if retryAfter := resp.Header.Get("Retry-After"); retryAfter != "" {
//				if parsed, err := strconv.Atoi(retryAfter); err == nil {
//					waitTime = time.Duration(parsed) * time.Second
//				}
//			} else if resetTokens := resp.Header.Get("x-ratelimit-reset-tokens"); resetTokens != "" {
//				if parsedDur, err := time.ParseDuration(resetTokens); err == nil {
//					if parsedDur > waitTime {
//						waitTime = parsedDur
//					}
//				}
//			}
//
//			// Add a slight 500ms buffer to ensure the token bucket fully resets
//			waitTime += time.Millisecond * 500
//
//			fmt.Printf("\n[WARNING] Page %d: Rate limited (429). Waiting %v before attempt %d/%d...\n", pageNumber, waitTime, attempt+1, maxAttempts)
//
//			resp.Body.Close() // Manually close in loop to prevent memory leaks
//
//			select {
//			case <-ctx.Done():
//				return nil, ctx.Err()
//			case <-time.After(waitTime):
//				continue // Try again!
//			}
//		}
//
//		if resp.StatusCode != http.StatusOK {
//			bodyBytes, _ := io.ReadAll(resp.Body)
//			resp.Body.Close()
//			lastErr = fmt.Errorf("groq returned status %d: %s", resp.StatusCode, string(bodyBytes))
//
//			// If it is a server error (500s), it's worth retrying
//			if resp.StatusCode >= 500 {
//				time.Sleep(time.Second * 3)
//				continue
//			}
//
//			// If it's a 4xx error (other than 429), our request is malformed. No point retrying.
//			return nil, lastErr
//		}
//
//		var response struct {
//			Choices []struct {
//				Message struct {
//					Content string `json:"content"`
//				} `json:"message"`
//			} `json:"choices"`
//		}
//
//		if err := json.NewDecoder(resp.Body).Decode(&response); err != nil {
//			resp.Body.Close()
//			return nil, err
//		}
//
//		resp.Body.Close() // Cleanly close upon success
//
//		if len(response.Choices) == 0 {
//			return nil, fmt.Errorf("no choices returned from api")
//		}
//
//		return parseAIResponse(response.Choices[0].Message.Content, pageNumber)
//	}
//
//	return nil, fmt.Errorf("failed to process page %d after %d attempts. last error: %w", pageNumber, maxAttempts, lastErr)
//}

func (o *AIService) structureAsJSON(ctx context.Context, rawText string, pageNumber int) (*PageData, error) {
	apiKey := os.Getenv("NVIDIA_API_KEY")
	if apiKey == "" {
		return nil, fmt.Errorf("NVIDIA_API_KEY is missing from environment")
	}

	const maxAttempts = 5
	var lastErr error
	client := &http.Client{Timeout: 60 * time.Second}

	for attempt := 1; attempt <= maxAttempts; attempt++ {
		requestBody := map[string]interface{}{
			"model": "qwen/qwen3-next-80b-a3b-instruct",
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
			"max_tokens":      4096, // Prevents 400 JSON validation errors from cut-off outputs
		}

		jsonValue, _ := json.Marshal(requestBody)

		req, err := http.NewRequestWithContext(ctx, "POST", "https://integrate.api.nvidia.com/v1/chat/completions", bytes.NewBuffer(jsonValue))
		if err != nil {
			return nil, err
		}

		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+apiKey)

		resp, err := client.Do(req)
		if err != nil {
			lastErr = fmt.Errorf("nvidia api request failed: %w", err)
			fmt.Printf("\n[WARNING] Page %d: Network error (Attempt %d/%d): %v\n", pageNumber, attempt, maxAttempts, err)
			time.Sleep(time.Second * 2)
			continue
		}

		// -------------------------------------------------------------
		// DYNAMIC WAITING: Wait for Tokens to Refresh on 429
		// -------------------------------------------------------------
		if resp.StatusCode == http.StatusTooManyRequests {
			waitTime := time.Second * 5 // Default fallback

			if retryAfter := resp.Header.Get("Retry-After"); retryAfter != "" {
				if parsed, err := strconv.Atoi(retryAfter); err == nil {
					waitTime = time.Duration(parsed) * time.Second
				}
			} else if resetTokens := resp.Header.Get("x-ratelimit-reset-tokens"); resetTokens != "" {
				if parsedDur, err := time.ParseDuration(resetTokens); err == nil {
					if parsedDur > waitTime {
						waitTime = parsedDur
					}
				}
			}

			waitTime += time.Millisecond * 500

			fmt.Printf("\n[WARNING] Page %d: Rate limited (429). Waiting %v before attempt %d/%d...\n", pageNumber, waitTime, attempt+1, maxAttempts)

			resp.Body.Close()

			select {
			case <-ctx.Done():
				return nil, ctx.Err()
			case <-time.After(waitTime):
				continue
			}
		}

		if resp.StatusCode != http.StatusOK {
			bodyBytes, _ := io.ReadAll(resp.Body)
			resp.Body.Close()
			lastErr = fmt.Errorf("nvidia returned status %d: %s", resp.StatusCode, string(bodyBytes))

			if resp.StatusCode >= 500 {
				time.Sleep(time.Second * 3)
				continue
			}

			return nil, lastErr
		}

		var response struct {
			Choices []struct {
				Message struct {
					Content string `json:"content"`
				} `json:"message"`
			} `json:"choices"`
		}

		if err := json.NewDecoder(resp.Body).Decode(&response); err != nil {
			resp.Body.Close()
			return nil, err
		}

		resp.Body.Close()

		if len(response.Choices) == 0 {
			return nil, fmt.Errorf("no choices returned from api")
		}

		return parseAIResponse(response.Choices[0].Message.Content, pageNumber)
	}

	return nil, fmt.Errorf("failed to process page %d after %d attempts. last error: %w", pageNumber, maxAttempts, lastErr)
}

// =========================================================================
// 3. AI PARSING & SANITIZATION
// =========================================================================

func parseAIResponse(raw string, pageNumber int) (*PageData, error) {
	cleaned := stripThinkingBlock(raw)
	cleaned = stripMarkdownFences(cleaned) // In case of nested fences

	fmt.Printf("\n--- PAGE %d TEXT MODEL JSON ---\n%s\n---------------------------\n", pageNumber, cleaned)

	if strings.TrimSpace(cleaned) == "" {
		return nil, fmt.Errorf(
			"page %d: model returned an empty response after stripping thinking block.\nRaw response:\n%s",
			pageNumber, raw,
		)
	}

	var response struct {
		Header *Header                 `json:"header"`
		Items  []ExtractedManifestItem `json:"items"`
	}

	if err := json.Unmarshal([]byte(cleaned), &response); err != nil {
		return nil, fmt.Errorf(
			"page %d: JSON parse failed.\nRaw response:\n%s\nError: %w",
			pageNumber, raw, err,
		)
	}

	if response.Items == nil {
		response.Items = []ExtractedManifestItem{}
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
		start := strings.Index(s, openTag)
		if start == -1 {
			break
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

// =========================================================================
// 4. THE PROMPT
// =========================================================================

const jsonStructuringPrompt = `You are an expert data extraction AI. Your task is to convert the raw shipping manifest text into the exact required JSON structure.

CRITICAL RULES:
1. MANDATORY STRUCTURE: You MUST return a JSON object containing BOTH a "header" object and an "items" array. Even if you think there are no items, return an empty array "items": [].
2. EXTRACT HEADER FIRST: Look for overall manifest details like Manifest Name (e.g., "ER326TH"), Groupage, and Date.
3. SKIP HEADERS: Ignore the column headers ("HB/L", "Marks", etc.). Do NOT create a manifest item for the final "TOTAL:" row at the bottom of the page.
4. STRICT ANTI-BLEEDING: If a field is missing in the raw text, use a blank string "" or 0.0. Do NOT steal data from other columns!
   - NEVER use the Destination Port (e.g., "NAIROBI, KENYA") as a Shipper or Consignee "name". 
   - NEVER copy "weight", "cbm", or "quantity" values into the "amount" field. 
   - If there is no explicit price/amount listed (indicated by KSH, USD, or SEA FREIGHT), you MUST set "amount" to 0.0.
5. MARKS vs SHIPPING ORDERS: 
   - Marks are usually names/places (e.g., "FLABKENYA").
   - Shipping Orders are strictly alphanumeric codes. Separate multiple shipping orders into the array. Do not put names here!
6. STITCH FRAGMENTS: Reconstruct broken text across lines. For example, "26010315\n1E" becomes "260103151E", "CABI\nN\nET" becomes "CABINET".
7. PARSING GOODS: Goods appear in the format "NAME(QTY UOM)". 
   - Example: "TILE(6PLT)" -> name: "TILE", quantity: 6, unit_of_measure: "PLT".
   - Ensure goods 'quantity' is an integer, not a float.
8. SHIPPER & CONSIGNEE: Extract them into the name and contact fields. 
   - PHONE NUMBER FORMAT: You MUST format all 'contact' fields to strictly start with a '+' followed only by digits (e.g., "+254723874808"). Strip out spaces, dashes, and parentheses.
9. AMOUNT vs DEPOSIT: Look specifically for currency indicators ("SEA FREIGHT", "KSH", "USD") to find the amount. Ignore the currency text and extract the pure numeric float value. Only extract a 'deposit' if there is a uniquely separate, distinct value clearly intended as a deposit. Otherwise, default deposit to 0.0.
10. NUMBERS: Ensure item 'quantity' fields are parsed correctly as integers, and 'cbm', 'weight', and 'amount' are parsed as floats.
11. HEADER TOTALS: If you see a "TOTAL:" row at the very bottom of the text, extract its Total CBM, Total Weight, and Total Amount, and place them into the 'cbm', 'weight', and 'amount' fields inside the 'header' JSON object. If no total row exists on this page, default them to 0.0.

RAW TEXT:
%s

REQUIRED JSON STRUCTURE:
{
  "header": { 
    "name": "string", 
    "groupage": true, 
    "remarks": null, 
    "date": "YYYY-MM-DD",
    "cbm": 0.0,
    "weight": 0.0,
    "amount": 0.0
  },
  "items": [
    {
      "hbl": "string",
      "marks": "string",
      "shipping_orders": ["string"],
      "shipper": { "name": "string", "contact": "string" },
      "goods": [{ "name": "string", "quantity": 0, "unit_of_measure": "string" }],
      "quantity": 0,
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
