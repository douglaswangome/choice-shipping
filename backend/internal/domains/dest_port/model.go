package dest_port

import (
	"context"
	"database/sql"
	"errors"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type DestPort struct {
	ID      uuid.UUID `json:"id"`
	City    string    `json:"city"`
	Country string    `json:"country"`
}

func (d *DestPort) ValidateDestPort() error {
	if d.City == "" {
		return errors.New("dest port city is required")
	}
	if d.Country == "" {
		return errors.New("dest port country is required")
	}
	return nil
}

type CreateDestPortRequest struct {
	City    string `json:"city"`
	Country string `json:"country"`
}

type Response struct {
	ID      uuid.UUID `json:"id"`
	City    string    `json:"city"`
	Country string    `json:"country"`
}

type ReportRow struct {
	City    string `json:"city"`
	Country string `json:"country"`
}

type Repository interface {
	CreateDestPort(ctx context.Context, destPort *DestPort) (*DestPort, error)
	CreateDestPortTx(tx *sql.Tx, destPort *DestPort) (*DestPort, error)
	GetDestPortByCityCountry(city string, country string) (*DestPort, error)
	GetDestPortByCityAndCountryTx(tx *sql.Tx, city string, country string) (*DestPort, error)
	GetDestPortByID(id uuid.UUID) (*DestPort, error)
	ListDestPorts(query query_params.QueryParams) ([]*DestPort, int, error)
	ListAllDestPorts() ([]*DestPort, error)
}
