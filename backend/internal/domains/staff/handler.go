package staff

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

func NewStaffHandler(logger *log.Logger, repo Repository) *Handler {
	return &Handler{Logger: logger, Repo: repo}
}

func toStaffResponse(staff *Staff) *Response {
	return &Response{
		ID:        staff.ID,
		Name:      staff.Name,
		Phone:     staff.Phone,
		IsDeleted: staff.IsDeleted,
		CreatedAt: staff.CreatedAt,
		UpdatedAt: staff.UpdatedAt,
	}
}

func (h *Handler) HandleGetStaffByID(w http.ResponseWriter, req *http.Request) {
	staff, err := h.getStaffByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting staff by ID:", err)
		return
	}
	if staff == nil {
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"staff": toStaffResponse(staff)})
}

func (h *Handler) HandleUpdateStaff(w http.ResponseWriter, req *http.Request) {
	staff, err := h.getStaffByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting staff by ID:", err)
		return
	}
	if staff == nil {
		return
	}

	var updateStaffRequest UpdateStaffRequest
	if err := json.NewDecoder(req.Body).Decode(&updateStaffRequest); err != nil {
		h.Logger.Println("Error decoding update staff request:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	staff.Name = updateStaffRequest.Name
	staff.Phone = updateStaffRequest.Phone
	if err := staff.ValidateStaff(); err != nil {
		h.Logger.Println("Error validating staff:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	updatedStaff, err := h.Repo.UpdateStaff(req.Context(), staff)
	if err != nil {
		h.Logger.Println("Error updating staff:", err)
		if utils.IsUniqueViolation(err) {
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "staff already exists"})
			return
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"staff": toStaffResponse(updatedStaff)})
}

func (h *Handler) HandleDeleteStaff(w http.ResponseWriter, req *http.Request) {
	staff, err := h.getStaffByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting staff by ID:", err)
		return
	}
	if staff == nil {
		return
	}

	if err := h.Repo.DeleteStaff(req.Context(), staff.ID); err != nil {
		h.Logger.Println("Error deleting staff:", err)
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "staff does not exist"})
			return
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "staff deleted"})
}

func (h *Handler) HandleListStaff(w http.ResponseWriter, req *http.Request) {
	query := query_params.ReadQueryParams(req, "is_deleted")

	staffList, count, err := h.Repo.ListStaff(query)
	if err != nil {
		h.Logger.Println("Error listing staff:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(staffList))
	for _, staff := range staffList {
		content = append(content, toStaffResponse(staff))
	}

	response := query_params.NewPaginatedResponse(content, query.Pagination, count)
	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"staff": response})
}

func (h *Handler) HandleListAllStaff(w http.ResponseWriter, _ *http.Request) {
	staffList, err := h.Repo.ListAllStaff()
	if err != nil {
		h.Logger.Println("Error listing all staff:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(staffList))
	for _, staff := range staffList {
		content = append(content, toStaffResponse(staff))
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"staff": content})
}

func (h *Handler) HandleExportStaff(w http.ResponseWriter, req *http.Request) {
	var body struct {
		IDs      []uuid.UUID `json:"ids"`
		Subtitle string      `json:"subtitle"`
	}

	if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
		h.Logger.Println("Error decoding body:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid body payload"})
		return
	}

	query := query_params.ReadQueryParams(req, "is_deleted")

	staffList, err := h.loadStaffForExport(body.IDs, query)
	if err != nil {
		h.Logger.Println("Error loading staff for export:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	reportRows := h.buildStaffReportRows(staffList)

	pdfBytes, err := GenerateStaffReport(body.Subtitle, reportRows)
	if err != nil {
		h.Logger.Println("Error generating report:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	filename := fmt.Sprintf("staff_report_%s.pdf", time.Now().Format("20060102150405"))
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(pdfBytes)
}

func (h *Handler) loadStaffForExport(ids []uuid.UUID, query query_params.QueryParams) ([]*Staff, error) {
	if len(ids) == 0 {
		staffList, _, err := h.Repo.ListStaff(query)
		return staffList, err
	}

	staffList := make([]*Staff, 0, len(ids))
	for _, id := range ids {
		staff, err := h.Repo.GetStaffByID(id)
		if err != nil {
			h.Logger.Println("Error getting staff by ID:", err)
			return nil, err
		}
		staffList = append(staffList, staff)
	}

	return staffList, nil
}

func (h *Handler) buildStaffReportRows(staffList []*Staff) []*ReportRow {
	rows := make([]*ReportRow, 0, len(staffList))
	for _, s := range staffList {
		rows = append(rows, &ReportRow{Name: s.Name, Phone: s.Phone})
	}
	return rows
}

func (h *Handler) getStaffByIDParam(w http.ResponseWriter, req *http.Request) (*Staff, error) {
	staffID, err := utils.ReadIDParam(req)
	if err != nil {
		h.Logger.Println("Error reading staff ID param:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	if !staffID.IsUUID {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid staff ID"})
		return nil, errors.New("invalid staff ID")
	}

	existingStaff, err := h.Repo.GetStaffByID(staffID.UUIDValue)
	if err != nil {
		h.Logger.Println("Error getting staff by ID:", err)
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "staff does not exist"})
			return nil, nil
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	return existingStaff, nil
}
