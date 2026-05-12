package staff

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type Staff struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	Phone     string    `json:"phone"`
	IsDeleted bool      `json:"is_deleted"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (s *Staff) ValidateStaff() error {
	s.Name = strings.TrimSpace(s.Name)
	s.Phone = strings.TrimSpace(s.Phone)

	if s.Name == "" {
		return errors.New("name is required")
	}
	if s.Phone == "" {
		return errors.New("phone is required")
	}

	return nil
}

type CreateStaffRequest struct {
	Name  string `json:"name"`
	Phone string `json:"phone"`
}

type UpdateStaffRequest struct {
	Name  string `json:"name"`
	Phone string `json:"phone"`
}

type Response struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	Phone     string    `json:"phone"`
	IsDeleted bool      `json:"is_deleted"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type ReportRow struct {
	Name  string `json:"name"`
	Phone string `json:"phone"`
}

type Repository interface {
	GetStaffByID(id uuid.UUID) (*Staff, error)
	UpdateStaff(ctx context.Context, staff *Staff) (*Staff, error)
	DeleteStaff(ctx context.Context, id uuid.UUID) error
	ListStaff(query query_params.QueryParams) ([]*Staff, int, error)
	ListAllStaff() ([]*Staff, error)
}
