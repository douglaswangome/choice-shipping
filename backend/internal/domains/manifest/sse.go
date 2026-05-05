package manifest

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
)

const (
	SSEEventPage  = "page"
	SSEEventError = "error"
	SSEEventDone  = "done"
)

type SSEPageEvent struct {
	Type       string    `json:"type"`
	TotalPages int       `json:"total_pages"`
	Data       *PageData `json:"data"`
}

type SSEErrorEvent struct {
	Type       string `json:"type"`
	PageNumber int    `json:"page_number"`
	TotalPages int    `json:"total_pages"`
	Message    string `json:"message"`
}

type SSEDoneEvent struct {
	Type           string `json:"type"`
	TotalPages     int    `json:"total_pages"`
	ProcessedPages int    `json:"processed_pages"`
	SkippedPages   int    `json:"skipped_pages"`
}

type SSEWriter struct {
	w       http.ResponseWriter
	flusher http.Flusher
	logger  *log.Logger
}

// NewSSEWriter sets SSE headers, writes 200 OK, and returns a ready writer.
// Call this only once per request — WriteHeader cannot be called again after this.
func NewSSEWriter(w http.ResponseWriter, logger *log.Logger) (*SSEWriter, error) {
	flusher, ok := w.(http.Flusher)
	if !ok {
		return nil, fmt.Errorf("streaming not supported: ResponseWriter does not implement http.Flusher")
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.WriteHeader(http.StatusOK)

	return &SSEWriter{w: w, flusher: flusher, logger: logger}, nil
}

// Send marshals payload as JSON and writes a named SSE event to the stream.
func (s *SSEWriter) Send(eventName string, payload any) error {
	jsonBytes, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("marshalling SSE payload for event %q: %w", eventName, err)
	}

	// SSE wire format:
	//   event: <name>\n
	//   data: <json>\n
	//   \n          ← blank line terminates the event
	if _, err := fmt.Fprintf(s.w, "event: %s\ndata: %s\n\n", eventName, jsonBytes); err != nil {
		return fmt.Errorf("writing SSE event %q: %w", eventName, err)
	}

	s.flusher.Flush()
	return nil
}

func (s *SSEWriter) Ping() error {
	if _, err := fmt.Fprintf(s.w, ": ping\n\n"); err != nil {
		return fmt.Errorf("writing SSE ping: %w", err)
	}
	s.flusher.Flush()
	return nil
}
