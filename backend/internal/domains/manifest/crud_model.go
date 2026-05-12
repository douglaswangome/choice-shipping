package manifest

import (
	"context"
	"database/sql"
	"errors"

	"github.com/douglaswangome/choice_shipping/backend/internal/global"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

// Manifest is the persisted manifest header record from the `manifests` table.
type Manifest struct {
	ID       uuid.UUID       `json:"id"`
	Name     string          `json:"name"`
	Groupage bool            `json:"groupage"`
	Remarks  *string         `json:"remarks"`
	Date     string          `json:"date"` // YYYY-MM-DD
	CBM      decimal.Decimal `json:"cbm"`
	Weight   decimal.Decimal `json:"weight"`
	Amount   decimal.Decimal `json:"amount"`
}

func (m *Manifest) ValidateManifest() error {
	if m.Name == "" {
		return errors.New("manifest name is required")
	}
	if global.ValidateDate(m.Date) != nil {
		return errors.New("invalid manifest date")
	}

	return nil
}

type CreateManifestRequest struct {
	Header Header                  `json:"header"`
	Items  []ExtractedManifestItem `json:"items"`
}

type Response struct {
	ID       uuid.UUID       `json:"id"`
	Name     string          `json:"name"`
	Groupage bool            `json:"groupage"`
	Remarks  *string         `json:"remarks"`
	Date     string          `json:"date"`
	CBM      decimal.Decimal `json:"cbm"`
	Weight   decimal.Decimal `json:"weight"`
	Amount   decimal.Decimal `json:"amount"`
}

type ReportRow struct {
	Name     string          `json:"name"`
	Date     string          `json:"date"`
	Groupage bool            `json:"groupage"`
	CBM      decimal.Decimal `json:"cbm"`
	Weight   decimal.Decimal `json:"weight"`
	Amount   decimal.Decimal `json:"amount"`
}

type Repository interface {
	CreateManifest(ctx context.Context, manifest *Manifest) (*Manifest, error)
	CreateManifestTx(tx *sql.Tx, manifest *Manifest) (*Manifest, error)
	GetManifestByID(id uuid.UUID) (*Manifest, error)
	ListManifests(query query_params.QueryParams) ([]*Manifest, int, error)
	ListAllManifests() ([]*Manifest, error)
}
