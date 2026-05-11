package delivery_note

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/domains/goods_description"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/party"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/staff"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type Handler struct {
	Logger        *log.Logger
	Repo          Repository
	PartyRepo     party.Repository
	GoodsDescRepo goods_description.Repository
	StaffRepo     staff.Repository
}

func NewDeliveryNoteHandler(logger *log.Logger, repo Repository, partyRepo party.Repository, goodsDescRepo goods_description.Repository, staffRepo staff.Repository) *Handler {
	return &Handler{
		Logger:        logger,
		Repo:          repo,
		PartyRepo:     partyRepo,
		GoodsDescRepo: goodsDescRepo,
		StaffRepo:     staffRepo,
	}
}

func toDeliveryNoteResponse(note *DeliveryNote, items []DeliveryNoteItem) *Response {
	return &Response{
		ID:             note.ID,
		ManifestItemID: note.ManifestItemID,
		Name:           note.Name,
		DeliveredBy:    note.DeliveredBy,
		DeliveredByID:  note.DeliveredByID,
		CollectedByID:  note.CollectedByID,
		ReceivedBy:     note.ReceivedBy,
		IsCollection:   note.IsCollection(),
		DeliveredAt:    note.DeliveredAt,
		Notes:          note.Notes,
		Items:          items,
		CreatedAt:      note.CreatedAt,
		UpdatedAt:      note.UpdatedAt,
	}
}

func (h *Handler) HandleCreateDeliveryNote(w http.ResponseWriter, r *http.Request) {
	var req CreateDeliveryNoteRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.Logger.Println("Error decoding create delivery note request:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	note, items, err := NewDeliveryNote(req)
	if err != nil {
		h.Logger.Println("Error building delivery note:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	created, createdItems, err := h.Repo.CreateDeliveryNote(r.Context(), note, items)
	if err != nil {
		h.Logger.Println("Error creating delivery note:", err)
		if utils.IsUniqueViolation(err) {
			_ = utils.WriteJson(w, http.StatusConflict, utils.Envelope{"error": "delivery note already exists"})
			return
		}
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to create delivery note"})
		return
	}

	_ = utils.WriteJson(w, http.StatusCreated, utils.Envelope{"delivery_note": toDeliveryNoteResponse(created, createdItems)})
}

func (h *Handler) HandleGetDeliveryNoteByID(w http.ResponseWriter, r *http.Request) {
	note, items, err := h.getDeliveryNoteByIDParam(w, r)
	if err != nil {
		h.Logger.Println("Error getting delivery note by ID:", err)
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"delivery_note": toDeliveryNoteResponse(note, items)})
}

func (h *Handler) HandleListDeliveryNotes(w http.ResponseWriter, r *http.Request) {
	query := query_params.ReadQueryParams(r, "manifest_id", "manifest_item_id", "delivered_by", "delivered_at", "created_at")

	notes, count, err := h.Repo.ListDeliveryNotes(query)
	if err != nil {
		h.Logger.Println("Error listing delivery notes:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(notes))
	for _, note := range notes {
		content = append(content, toDeliveryNoteResponse(note, nil))
	}

	response := query_params.NewPaginatedResponse(content, query.Pagination, count)
	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"delivery_notes": response})
}

func (h *Handler) HandleDeleteDeliveryNote(w http.ResponseWriter, r *http.Request) {
	id, err := utils.ReadIDParam(r)
	if err != nil || !id.IsUUID {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid delivery note ID"})
		return
	}

	if err := h.Repo.DeleteDeliveryNote(r.Context(), id.UUIDValue); err != nil {
		h.Logger.Println("Error deleting delivery note:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to delete delivery note"})
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "delivery note deleted"})
}

func (h *Handler) HandleExportDeliveryNotes(w http.ResponseWriter, r *http.Request) {
	var body struct {
		IDs      []uuid.UUID `json:"ids"`
		Subtitle string      `json:"subtitle"`
	}

	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		h.Logger.Println("Error decoding body:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	query := query_params.ReadQueryParams(r, "manifest_id", "manifest_item_id", "delivered_by", "delivered_at", "created_at")

	notes, allItems, err := h.loadDeliveryNotesForExport(r, body.IDs, query)
	if err != nil {
		h.Logger.Println("Error loading delivery notes for export:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to load delivery notes"})
		return
	}

	reportRows, err := h.buildDeliveryNoteReportRows(notes, allItems)
	if err != nil {
		h.Logger.Println("Error building report rows:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to build report"})
		return
	}

	pdfBytes, err := GenerateDeliveryNotesReport(body.Subtitle, reportRows)
	if err != nil {
		h.Logger.Println("Error generating report:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to generate report"})
		return
	}

	filename := fmt.Sprintf("delivery_notes_report_%s.pdf", time.Now().Format("20060102150405"))
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(pdfBytes)
}

func (h *Handler) loadDeliveryNotesForExport(r *http.Request, ids []uuid.UUID, query query_params.QueryParams) ([]*DeliveryNote, [][]DeliveryNoteItem, error) {
	if len(ids) == 0 {
		notes, _, err := h.Repo.ListDeliveryNotes(query)
		if err != nil {
			return nil, nil, err
		}
		allItems := make([][]DeliveryNoteItem, 0, len(notes))
		for _, note := range notes {
			_, items, err := h.Repo.GetDeliveryNoteByID(r.Context(), note.ID)
			if err != nil {
				return nil, nil, err
			}
			allItems = append(allItems, items)
		}
		return notes, allItems, nil
	}

	notes := make([]*DeliveryNote, 0, len(ids))
	allItems := make([][]DeliveryNoteItem, 0, len(ids))
	for _, id := range ids {
		note, items, err := h.Repo.GetDeliveryNoteByID(r.Context(), id)
		if err != nil {
			return nil, nil, err
		}
		notes = append(notes, note)
		allItems = append(allItems, items)
	}

	return notes, allItems, nil
}

func (h *Handler) buildDeliveryNoteReportRows(notes []*DeliveryNote, allItems [][]DeliveryNoteItem) ([]*ReportRow, error) {
	rows := make([]*ReportRow, 0, len(notes))

	for i, note := range notes {
		row := &ReportRow{
			Name:        note.Name,
			DeliveredBy: note.DeliveredBy,
			DeliveredAt: note.DeliveredAt,
			Notes:       note.Notes,
			ReceivedBy:  note.ReceivedBy,
		}

		// fetch consignee party
		if note.CollectedByID != nil {
			party, err := h.PartyRepo.GetPartyByID(*note.CollectedByID)
			if err != nil {
				return nil, fmt.Errorf("failed to get consignee party: %w", err)
			}
			row.ConsigneeName = party.Name
			row.ConsigneePhone = party.Phone
			row.IsCollection = true
		}

		// fetch delivered by staff
		if note.DeliveredByID != nil {
			staff, err := h.StaffRepo.GetStaffByID(*note.DeliveredByID)
			if err != nil {
				return nil, fmt.Errorf("failed to get staff: %w", err)
			}
			row.DeliveredBy = staff.Name
			row.DeliveredByPhone = staff.Phone
		}

		// map items — need goods description for name and unit
		items := allItems[i]
		reportItems := make([]ItemReportRow, 0, len(items))
		for _, item := range items {
			gd, err := h.GoodsDescRepo.GetGoodsDescriptionByID(item.GoodsDescriptionID)
			if err != nil {
				return nil, fmt.Errorf("failed to get goods description: %w", err)
			}
			reportItems = append(reportItems, ItemReportRow{
				ItemName:          gd.Name,
				Quantity:          item.QuantityDelivered,
				UnitOfMeasureCode: gd.UnitOfMeasureCode,
			})
		}
		row.Items = reportItems

		rows = append(rows, row)
	}

	return rows, nil
}

func (h *Handler) getDeliveryNoteByIDParam(w http.ResponseWriter, r *http.Request) (*DeliveryNote, []DeliveryNoteItem, error) {
	id, err := utils.ReadIDParam(r)
	if err != nil {
		h.Logger.Println("Error reading delivery note ID param:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, nil, err
	}

	if !id.IsUUID {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid delivery note ID"})
		return nil, nil, errors.New("invalid delivery note ID")
	}

	note, items, err := h.Repo.GetDeliveryNoteByID(r.Context(), id.UUIDValue)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "delivery note not found"})
			return nil, nil, err
		}
		h.Logger.Println("Error getting delivery note by ID:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": err.Error()})
		return nil, nil, err
	}

	return note, items, nil
}
