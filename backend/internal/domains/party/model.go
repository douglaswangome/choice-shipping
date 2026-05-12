package party

import (
	"context"
	"database/sql"
	"errors"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type Party struct {
	ID          uuid.UUID `json:"id"`
	Name        string    `json:"name"`
	Phone       string    `json:"phone"`
	IsShipper   bool      `json:"is_shipper"`
	IsConsignee bool      `json:"is_consignee"`
}

func (p *Party) ValidateParty() error {
	if p.Name == "" {
		return errors.New("party name is required")
	}
	if p.Phone == "" {
		return errors.New("party phone is required")
	}

	return nil
}

type CreatePartyRequest struct {
	Name        string `json:"name"`
	Phone       string `json:"phone"`
	IsShipper   bool   `json:"is_shipper"`
	IsConsignee bool   `json:"is_consignee"`
}

type Response struct {
	ID          uuid.UUID `json:"id"`
	Name        string    `json:"name"`
	Phone       string    `json:"phone"`
	IsShipper   bool      `json:"is_shipper"`
	IsConsignee bool      `json:"is_consignee"`
}

type ReportRow struct {
	Name  string `json:"name"`
	Phone string `json:"phone"`
}

type Repository interface {
	CreateParty(ctx context.Context, party *Party) (*Party, error)
	CreatePartyTx(tx *sql.Tx, party *Party) (*Party, error)
	GetPartyByPhone(phone string) (*Party, error)
	GetPartyByPhoneTx(tx *sql.Tx, phone string) (*Party, error)
	GetPartyByID(id uuid.UUID) (*Party, error)
	UpdateParty(ctx context.Context, party *Party) (*Party, error)
	UpdatePartyTx(tx *sql.Tx, party *Party) (*Party, error)
	ListParties(query query_params.QueryParams) ([]*Party, int, error)
	ListAllParties() ([]*Party, error)
}
