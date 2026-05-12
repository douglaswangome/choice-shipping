package role

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/domains/role/permission"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type Handler struct {
	Logger *log.Logger
	Repo   Repository
}

func NewRoleHandler(logger *log.Logger, repo Repository) *Handler {
	return &Handler{Logger: logger, Repo: repo}
}

func toRoleResponse(role *Role) *Response {
	perms := make([]permission.Permission, 0, len(role.Permissions))
	perms = append(perms, role.Permissions...)
	return &Response{
		ID:          role.ID,
		Name:        role.Name,
		Description: role.Description,
		Permissions: perms,
		CreatedAt:   role.CreatedAt,
		UpdatedAt:   role.UpdatedAt,
	}
}

func (h *Handler) HandleCreateRole(w http.ResponseWriter, req *http.Request) {
	var createRoleRequest CreateRoleRequest
	if err := json.NewDecoder(req.Body).Decode(&createRoleRequest); err != nil {
		h.Logger.Println("Error decoding create role request:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	if len(createRoleRequest.PermissionIDs) == 0 {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "at least one permission is required"})
		return
	}

	role, err := NewRole(createRoleRequest.Name, createRoleRequest.Description)
	if err != nil {
		h.Logger.Println("Error creating role:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	createdRole, err := h.Repo.CreateRole(req.Context(), role, createRoleRequest.PermissionIDs)
	if err != nil {
		h.Logger.Println("Error creating role:", err)
		if utils.IsUniqueViolation(err) {
			_ = utils.WriteJson(w, http.StatusConflict, utils.Envelope{"error": "role already exists"})
			return
		}
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to create role"})
		return
	}

	_ = utils.WriteJson(w, http.StatusCreated, utils.Envelope{"role": toRoleResponse(createdRole)})
}

func (h *Handler) HandleGetRoleByID(w http.ResponseWriter, req *http.Request) {
	role, err := h.getRoleByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting role by ID:", err)
		return
	}
	if role == nil {
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"role": toRoleResponse(role)})
}

func (h *Handler) HandleUpdateRole(w http.ResponseWriter, req *http.Request) {
	role, err := h.getRoleByIDParam(w, req)
	if err != nil || role == nil {
		return
	}

	var updateRoleRequest UpdateRoleRequest
	if err := json.NewDecoder(req.Body).Decode(&updateRoleRequest); err != nil {
		h.Logger.Println("Error decoding update role request:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	if len(updateRoleRequest.PermissionIDs) == 0 {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "at least one permission is required"})
		return
	}

	role.Name = updateRoleRequest.Name
	role.Description = updateRoleRequest.Description
	if err := role.ValidateRole(); err != nil {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	updatedRole, err := h.Repo.UpdateRole(req.Context(), role, updateRoleRequest.PermissionIDs)
	if err != nil {
		h.Logger.Println("Error updating role:", err)
		if utils.IsUniqueViolation(err) {
			_ = utils.WriteJson(w, http.StatusConflict, utils.Envelope{"error": "role already exists"})
			return
		}
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to update role"})
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"role": toRoleResponse(updatedRole)})
}

func (h *Handler) HandleDeleteRole(w http.ResponseWriter, req *http.Request) {
	role, err := h.getRoleByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting role by ID:", err)
		return
	}
	if role == nil {
		return
	}

	if err := h.Repo.DeleteRole(req.Context(), role.ID); err != nil {
		h.Logger.Println("Error deleting role:", err)
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "role does not exist"})
			return
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "role deleted"})
}

func (h *Handler) HandleListRoles(w http.ResponseWriter, req *http.Request) {
	query := query_params.ReadQueryParams(req, "created_at")

	roles, count, err := h.Repo.ListRoles(query)
	if err != nil {
		h.Logger.Println("Error listing roles:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(roles))
	for _, role := range roles {
		content = append(content, toRoleResponse(role))
	}

	response := query_params.NewPaginatedResponse(content, query.Pagination, count)
	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"roles": response})
}

func (h *Handler) HandleListAllRoles(w http.ResponseWriter, _ *http.Request) {
	roles, err := h.Repo.ListAllRoles()
	if err != nil {
		h.Logger.Println("Error listing all roles:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(roles))
	for _, role := range roles {
		content = append(content, toRoleResponse(role))
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"roles": content})
}

func (h *Handler) HandleExportRoles(w http.ResponseWriter, req *http.Request) {
	var body struct {
		IDs      []uuid.UUID `json:"ids"`
		Subtitle string      `json:"subtitle"`
	}

	if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
		h.Logger.Println("Error decoding body:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid body payload"})
		return
	}

	query := query_params.ReadQueryParams(req, "created_at")

	roles, err := h.loadRolesForExport(body.IDs, query)
	if err != nil {
		h.Logger.Println("Error loading roles for export:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	reportRows := h.buildRoleReportRows(roles)

	pdfBytes, err := GenerateRolesReport(body.Subtitle, reportRows)
	if err != nil {
		h.Logger.Println("Error generating report:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	filename := fmt.Sprintf("roles_report_%s.pdf", time.Now().Format("20060102150405"))
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(pdfBytes)
}

func (h *Handler) loadRolesForExport(ids []uuid.UUID, query query_params.QueryParams) ([]*Role, error) {
	if len(ids) == 0 {
		roles, _, err := h.Repo.ListRoles(query)
		return roles, err
	}

	roles := make([]*Role, 0, len(ids))
	for _, id := range ids {
		role, err := h.Repo.GetRoleByID(id)
		if err != nil {
			h.Logger.Println("Error getting role by ID:", err)
			return nil, err
		}
		roles = append(roles, role)
	}

	return roles, nil
}

func (h *Handler) buildRoleReportRows(roles []*Role) []*ReportRow {
	rows := make([]*ReportRow, 0, len(roles))
	for _, role := range roles {
		rows = append(rows, &ReportRow{Name: role.Name, Description: role.Description})
	}
	return rows
}

func (h *Handler) getRoleByIDParam(w http.ResponseWriter, req *http.Request) (*Role, error) {
	roleID, err := utils.ReadIDParam(req)
	if err != nil {
		h.Logger.Println("Error reading role ID param:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	if !roleID.IsUUID {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid role ID"})
		return nil, errors.New("invalid role ID")
	}

	existingRole, err := h.Repo.GetRoleByID(roleID.UUIDValue)
	if err != nil {
		h.Logger.Println("Error getting role by ID:", err)
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "role does not exist"})
			return nil, nil
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	return existingRole, nil
}
