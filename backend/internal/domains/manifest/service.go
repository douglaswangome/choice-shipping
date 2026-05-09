package manifest

import "github.com/shopspring/decimal"

func NewManifest(name string, groupage bool, remarks *string, date string, cbm, weight, amount decimal.Decimal) (*Manifest, error) {
	m := &Manifest{
		Name:     name,
		Groupage: groupage,
		Remarks:  remarks,
		Date:     date,
		CBM:      cbm,
		Weight:   weight,
		Amount:   amount,
	}

	err := m.ValidateManifest()
	if err != nil {
		return nil, err
	}

	return m, nil
}
