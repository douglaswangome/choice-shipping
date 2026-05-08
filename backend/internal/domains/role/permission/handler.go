package permission

import (
	"log"
	"net/http"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
)

type Handler struct {
	Logger *log.Logger
	Repo   Repository
}

func NewPermissionHandler(logger *log.Logger, repo Repository) *Handler {
	return &Handler{Logger: logger, Repo: repo}
}

func toPermissionResponse(permission *Permission) *Response {
	return &Response{
		ID:        permission.ID,
		TableName: permission.TableName,
		Action:    permission.Action,
		CreatedAt: permission.CreatedAt,
	}
}

func (h *Handler) HandleListAllPermissions(w http.ResponseWriter, req *http.Request) {
	permissions, err := h.Repo.ListAllPermissions()
	if err != nil {
		h.Logger.Println("Error listing permissions: ", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to retrieve permissions"})
		return
	}

	content := make([]*Response, 0, len(permissions))
	for _, permission := range permissions {
		content = append(content, toPermissionResponse(permission))
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"permissions": content})
}
