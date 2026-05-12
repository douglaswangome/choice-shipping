package role

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/domains/role/permission"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type Role struct {
	ID          uuid.UUID               `json:"id"`
	Name        string                  `json:"name"`
	Description string                  `json:"description"`
	Permissions []permission.Permission `json:"permissions"`
	CreatedAt   time.Time               `json:"created_at"`
	UpdatedAt   time.Time               `json:"updated_at"`
}

func (r *Role) ValidateRole() error {
	r.Name = strings.TrimSpace(r.Name)
	r.Description = strings.TrimSpace(r.Description)

	if r.Name == "" {
		return errors.New("name is required")
	}

	return nil
}

type CreateRoleRequest struct {
	Name          string      `json:"name"`
	Description   string      `json:"description"`
	PermissionIDs []uuid.UUID `json:"permission_ids"`
}

type UpdateRoleRequest struct {
	Name          string      `json:"name"`
	Description   string      `json:"description"`
	PermissionIDs []uuid.UUID `json:"permission_ids"`
}

type Response struct {
	ID          uuid.UUID               `json:"id"`
	Name        string                  `json:"name"`
	Description string                  `json:"description"`
	Permissions []permission.Permission `json:"permissions"`
	CreatedAt   time.Time               `json:"created_at"`
	UpdatedAt   time.Time               `json:"updated_at"`
}

type ReportRow struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

type Repository interface {
	CreateRole(ctx context.Context, role *Role, permissionIDs []uuid.UUID) (*Role, error)
	GetRoleByID(id uuid.UUID) (*Role, error)
	UpdateRole(ctx context.Context, role *Role, permissionIDs []uuid.UUID) (*Role, error)
	DeleteRole(ctx context.Context, id uuid.UUID) error
	ListRoles(query query_params.QueryParams) ([]*Role, int, error)
	ListAllRoles() ([]*Role, error)
}
