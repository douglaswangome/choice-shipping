package party

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type Handler struct {
	Logger *log.Logger
	Repo   Repository
}

func NewPartyHandler(logger *log.Logger, repo Repository) *Handler {
	return &Handler{
		Logger: logger,
		Repo:   repo,
	}
}

func toPartyResponse(party *Party) *Response {
	return &Response{
		ID:          party.ID,
		Name:        party.Name,
		Phone:       party.Phone,
		IsShipper:   party.IsShipper,
		IsConsignee: party.IsConsignee,
	}
}

func (h *Handler) HandleCreateParty(w http.ResponseWriter, req *http.Request) {
	var createPartyRequest CreatePartyRequest
	err := json.NewDecoder(req.Body).Decode(&createPartyRequest)
	if err != nil {
		h.Logger.Println("Error decoding create party request:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	party, err := NewParty(createPartyRequest.Name, createPartyRequest.Phone, createPartyRequest.IsShipper, createPartyRequest.IsConsignee)
	if err != nil {
		h.Logger.Println("Error creating party:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	createdParty, err := h.Repo.CreateParty(req.Context(), party)
	if err != nil {
		h.Logger.Println("Error creating party:", err)
		if !utils.IsUniqueViolation(err) {
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "party already exists"})
			return
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	_ = utils.WriteJson(w, http.StatusCreated, utils.Envelope{"party": toPartyResponse(createdParty)})
}

func (h *Handler) HandleGetPartyByID(w http.ResponseWriter, req *http.Request) {
	party, err := h.getPartyByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting party by ID:", err)
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"party": toPartyResponse(party)})
}

func (h *Handler) HandleListParties(w http.ResponseWriter, req *http.Request) {
	query := query_params.ReadQueryParams(req, "is_shipper", "is_consignee")

	parties, count, err := h.Repo.ListParties(query)
	if err != nil {
		h.Logger.Println("Error listing parties:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(parties))
	for _, party := range parties {
		content = append(content, toPartyResponse(party))
	}

	response := query_params.NewPaginatedResponse(content, query.Pagination, count)
	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"parties": response})
}

func (h *Handler) HandleListAllParties(w http.ResponseWriter, _ *http.Request) {
	parties, err := h.Repo.ListAllParties()
	if err != nil {
		h.Logger.Println("Error listing all parties:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(parties))
	for _, party := range parties {
		content = append(content, toPartyResponse(party))
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"parties": content})
}

func (h *Handler) HandleExportParties(w http.ResponseWriter, req *http.Request) {
	var body struct {
		IDs      []uuid.UUID `json:"ids"`
		Subtitle string      `json:"subtitle"`
	}

	err := json.NewDecoder(req.Body).Decode(&body)
	if err != nil {
		h.Logger.Println("Error decoding body:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid body payloadcc"})
		return
	}

	query := query_params.ReadQueryParams(req, "is_shipper", "is_consignee")

	parties, err := h.loadPartiesForExport(body.IDs, query)
	if err != nil {
		h.Logger.Println("Error loading parties for export:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	reportRows := h.buildPartyReportRows(parties)

	pdfBytes, err := GeneratePartiesReport(body.Subtitle, reportRows)
	if err != nil {
		h.Logger.Println("Error generating report:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	filename := fmt.Sprintf("party_report_%s.pdf", time.Now().Format("20060102150405"))
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(pdfBytes)
}

func (h *Handler) loadPartiesForExport(ids []uuid.UUID, query query_params.QueryParams) ([]*Party, error) {
	if len(ids) == 0 {
		parties, _, err := h.Repo.ListParties(query)
		return parties, err
	}

	parties := make([]*Party, 0, len(ids))
	for _, id := range ids {
		party, err := h.Repo.GetPartyByID(id)
		if err != nil {
			h.Logger.Println("Error getting party by ID:", err)
			return nil, err
		}
		parties = append(parties, party)
	}

	return parties, nil
}

func (h *Handler) buildPartyReportRows(parties []*Party) []*ReportRow {
	rows := make([]*ReportRow, 0, len(parties))
	for _, p := range parties {
		rows = append(rows, &ReportRow{
			Name:  p.Name,
			Phone: p.Phone,
		})
	}
	return rows
}

func (h *Handler) getPartyByIDParam(w http.ResponseWriter, req *http.Request) (*Party, error) {
	partyID, err := utils.ReadIDParam(req)
	if err != nil {
		h.Logger.Println("Error reading party ID param:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	if !partyID.IsUUID {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid party ID"})
		return nil, errors.New("invalid party ID")
	}

	existingParty, err := h.Repo.GetPartyByID(partyID.UUIDValue)
	if err != nil {
		h.Logger.Println("Error getting party by ID:", err)
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "party does not exist"})
			return nil, nil
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	return existingParty, nil
}
