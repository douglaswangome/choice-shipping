package manifest

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"log"
	"mime/multipart"
	"net/http"
	"strings"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/domains/dest_port"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/goods_description"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/manifest_item"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/party"
	"github.com/gen2brain/go-fitz"
)

type Handler struct {
	Logger               *log.Logger
	AI                   *AIService
	Repo                 Repository
	ManifestItemRepo     manifest_item.Repository
	GoodsDescriptionRepo goods_description.Repository
	PartyRepo            party.Repository
	DestPortRepo         dest_port.Repository
}

func NewManifestHandler(
	logger *log.Logger,
	AI *AIService,
	repo Repository,
	manifestItemRepo manifest_item.Repository,
	goodsDescriptionRepo goods_description.Repository,
	partyRepo party.Repository,
	destPortRepo dest_port.Repository,
) *Handler {
	return &Handler{
		Logger:               logger,
		AI:                   AI,
		Repo:                 repo,
		ManifestItemRepo:     manifestItemRepo,
		GoodsDescriptionRepo: goodsDescriptionRepo,
		PartyRepo:            partyRepo,
		DestPortRepo:         destPortRepo,
	}
}

func (h *Handler) HandleManifestStream(w http.ResponseWriter, r *http.Request) {
	const maxUploadSize = 5 * 1024 * 1024
	r.Body = http.MaxBytesReader(w, r.Body, maxUploadSize)

	if err := r.ParseMultipartForm(32 << 20); err != nil {
		http.Error(w, "File too large or invalid form", http.StatusBadRequest)
		return
	}

	file, _, err := r.FormFile("file")
	if err != nil {
		http.Error(w, "File not found in request", http.StatusBadRequest)
		return
	}
	defer func(file multipart.File) {
		err := file.Close()
		if err != nil {
			return
		}
	}(file)

	fileBytes, err := readFileBytes(file)
	if err != nil {
		http.Error(w, "Failed to read uploaded file", http.StatusInternalServerError)
		return
	}

	if len(fileBytes) < 512 {
		http.Error(w, "File too small to be a valid PDF", http.StatusBadRequest)
		return
	}
	if http.DetectContentType(fileBytes[:512]) != "application/pdf" {
		http.Error(w, "File is not a PDF", http.StatusBadRequest)
		return
	}

	pagesText, err := convertPDFToTextInMemory(fileBytes)
	if err != nil {
		h.Logger.Printf("PDF conversion failed: %v", err)
		http.Error(w, "Failed to process PDF", http.StatusInternalServerError)
		return
	}

	totalPages := len(pagesText)
	if totalPages == 0 {
		http.Error(w, "PDF contains no pages", http.StatusBadRequest)
		return
	}

	sse, err := NewSSEWriter(w, h.Logger)
	if err != nil {
		h.Logger.Printf("SSE setup failed: %v", err)
		http.Error(w, "Streaming not supported", http.StatusInternalServerError)
		return
	}

	streamCtx, cancelStream := context.WithCancel(context.Background())
	defer cancelStream()

	processedPages := 0
	skippedPages := 0

	for i, text := range pagesText {
		pageNumber := i + 1

		h.Logger.Printf("processing page %d of %d", pageNumber, totalPages)
		heartbeatDone := make(chan struct{})
		go func() {
			ticker := time.NewTicker(15 * time.Second)
			defer ticker.Stop()
			for {
				select {
				case <-ticker.C:
					if err := sse.Ping(); err != nil {
						return // client disconnected
					}
					h.Logger.Printf("heartbeat sent (page %d still processing)", pageNumber)
				case <-heartbeatDone:
					return
				}
			}
		}()

		pageCtx, cancelPage := context.WithTimeout(streamCtx, 30*time.Minute)

		var pageData *PageData
		var err error

		for attempt := 1; attempt <= 3; attempt++ {
			pageData, err = h.AI.ProcessPage(pageCtx, text, pageNumber)

			if err == nil {
				break // Success! Break out of the retry loop.
			}

			h.Logger.Printf("[WARNING] Page %d: Attempt %d/3 failed: %v", pageNumber, attempt, err)

			if strings.Contains(err.Error(), "429") || strings.Contains(err.Error(), "rate_limit") {
				h.Logger.Printf("Rate limited by Groq. Sleeping for 15 seconds...")
				time.Sleep(15 * time.Second)
				continue // Try again!
			}

			if strings.Contains(err.Error(), "500") {
				break
			}

			time.Sleep(2 * time.Second)
		}

		cancelPage()
		close(heartbeatDone)

		if err != nil {
			h.Logger.Printf("page %d failed completely after retries: %v", pageNumber, err)

			if strings.Contains(err.Error(), "500") {
				_ = sse.Send(SSEEventError, SSEErrorEvent{
					Message: "AI API crashed or returned 500. Please wait for restart.",
				})
				return
			}
			continue // Skip this page and try the next one
		}

		processedPages++

		if err := sse.Send(SSEEventPage, SSEPageEvent{
			Type:       SSEEventPage,
			TotalPages: totalPages,
			Data:       pageData,
		}); err != nil {
			h.Logger.Printf("client disconnected after page %d — stopping stream", pageNumber)
			return
		}

		h.Logger.Printf("page %d emitted successfully", pageNumber)
	}

	_ = sse.Send(SSEEventDone, SSEDoneEvent{
		Type:           SSEEventDone,
		TotalPages:     totalPages,
		ProcessedPages: processedPages,
		SkippedPages:   skippedPages,
	})

	h.Logger.Printf("stream complete — %d/%d pages, %d skipped", processedPages, totalPages, skippedPages)
}

func readFileBytes(file multipart.File) ([]byte, error) {
	var buf bytes.Buffer
	if _, err := io.Copy(&buf, file); err != nil {
		return nil, fmt.Errorf("reading file into buffer: %w", err)
	}
	return buf.Bytes(), nil
}

func convertPDFToTextInMemory(pdfBytes []byte) ([]string, error) {
	doc, err := fitz.NewFromMemory(pdfBytes)
	if err != nil {
		return nil, fmt.Errorf("opening PDF from memory: %w", err)
	}
	defer func(doc *fitz.Document) {
		err := doc.Close()
		if err != nil {
			return
		}
	}(doc)

	var pagesText []string
	for n := 0; n < doc.NumPage(); n++ {
		// Extract native text directly from the PDF instead of rendering an image!
		text, err := doc.Text(n)
		if err != nil {
			return nil, fmt.Errorf("extracting text from page %d: %w", n, err)
		}
		pagesText = append(pagesText, text)
	}

	return pagesText, nil
}
