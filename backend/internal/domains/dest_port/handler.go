package dest_port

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

func NewDestPortHandler(logger *log.Logger, repo Repository) *Handler {
	return &Handler{
		Logger: logger,
		Repo:   repo,
	}
}

func toDestPortResponse(destPort *DestPort) *Response {
	return &Response{
		ID:      destPort.ID,
		City:    destPort.City,
		Country: destPort.Country,
	}
}

func (h *Handler) HandleCreateDestPort(w http.ResponseWriter, req *http.Request) {
	var createDestPortRequest CreateDestPortRequest
	err := json.NewDecoder(req.Body).Decode(&createDestPortRequest)
	if err != nil {
		h.Logger.Println("Error decoding create dest port request:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	destPort, err := NewDestPort(createDestPortRequest.City, createDestPortRequest.Country)
	if err != nil {
		h.Logger.Println("Error creating dest port:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	createdDestPort, err := h.Repo.CreateDestPort(req.Context(), destPort)
	if err != nil {
		h.Logger.Println("Error creating dest port:", err)
		if !utils.IsUniqueViolation(err) {
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "dest port already exists"})
			return
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	_ = utils.WriteJson(w, http.StatusCreated, utils.Envelope{"dest_port": toDestPortResponse(createdDestPort)})
}

func (h *Handler) HandleGetDestPortByID(w http.ResponseWriter, req *http.Request) {
	destPort, err := h.getDestPortByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting dest port by ID:", err)
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"dest_port": toDestPortResponse(destPort)})
}

func (h *Handler) HandleListDestPorts(w http.ResponseWriter, req *http.Request) {
	query := query_params.ReadQueryParams(req)

	destPorts, count, err := h.Repo.ListDestPorts(query)
	if err != nil {
		h.Logger.Println("Error listing dest ports:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(destPorts))
	for _, d := range destPorts {
		content = append(content, toDestPortResponse(d))
	}

	response := query_params.NewPaginatedResponse(content, query.Pagination, count)
	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"dest_ports": response})
}

func (h *Handler) HandleListAllDestPorts(w http.ResponseWriter, _ *http.Request) {
	destPorts, err := h.Repo.ListAllDestPorts()
	if err != nil {
		h.Logger.Println("Error listing all dest ports:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(destPorts))
	for _, d := range destPorts {
		content = append(content, toDestPortResponse(d))
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"dest_ports": content})
}

func (h *Handler) HandleExportDestPorts(w http.ResponseWriter, req *http.Request) {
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

	query := query_params.ReadQueryParams(req)

	destPorts, err := h.loadDestPortsForExport(body.IDs, query)
	if err != nil {
		h.Logger.Println("Error loading dest ports for export:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	reportRows := h.buildDestPortReportRows(destPorts)

	pdfBytes, err := GenerateDestPortsReport(body.Subtitle, reportRows)
	if err != nil {
		h.Logger.Println("Error generating report:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	filename := fmt.Sprintf("dest_ports_report_%s.pdf", time.Now().Format("20060102150405"))
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(pdfBytes)
}

func (h *Handler) loadDestPortsForExport(ids []uuid.UUID, query query_params.QueryParams) ([]*DestPort, error) {
	if len(ids) == 0 {
		destPorts, _, err := h.Repo.ListDestPorts(query)
		return destPorts, err
	}

	destPorts := make([]*DestPort, 0, len(ids))
	for _, id := range ids {
		destPort, err := h.Repo.GetDestPortByID(id)
		if err != nil {
			h.Logger.Println("Error getting dest port by ID:", err)
			return nil, err
		}
		destPorts = append(destPorts, destPort)
	}

	return destPorts, nil
}

func (h *Handler) buildDestPortReportRows(destPorts []*DestPort) []*ReportRow {
	rows := make([]*ReportRow, 0, len(destPorts))
	for _, d := range destPorts {
		rows = append(rows, &ReportRow{City: d.City, Country: d.Country})
	}
	return rows
}

func (h *Handler) getDestPortByIDParam(w http.ResponseWriter, req *http.Request) (*DestPort, error) {
	destPortID, err := utils.ReadIDParam(req)
	if err != nil {
		h.Logger.Println("Error reading dest port ID param:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	if !destPortID.IsUUID {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid dest port ID"})
		return nil, errors.New("invalid dest port ID")
	}

	existingDestPort, err := h.Repo.GetDestPortByID(destPortID.UUIDValue)
	if err != nil {
		h.Logger.Println("Error getting dest port by ID:", err)
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "dest port does not exist"})
			return nil, nil
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	return existingDestPort, nil
}
