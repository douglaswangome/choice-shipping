package manifest

import (
	"github.com/douglaswangome/choice_shipping/backend/internal/report"
	"github.com/johnfercher/maroto/v2/pkg/consts/orientation"
)

func GenerateManifestsReport(subtitle string, manifests []*ReportRow) ([]byte, error) {
	horizontal := orientation.Horizontal

	m, err := report.NewReport(
		report.Config{
			Title:       "Manifests Report",
			Subtitle:    subtitle,
			LogoPath:    "assets/logo.png",
			Address:     []string{"123 Main St", "Nairobi, Kenya"},
			Orientation: &horizontal,
		},
	)
	if err != nil {
		return nil, err
	}

	colSizes := []int{2, 2, 1, 1, 2, 1, 4}

	m.AddRows(report.TableHeader(colSizes, []string{"Name", "Date", "CBM", "Weight", "Amount", "Groupage", "Remarks"}))

	for i, mf := range manifests {
		m.AddRows(report.TableRow(colSizes, []string{mf.Name, mf.Date}, i%2 == 1))
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}
	return doc.GetBytes(), nil
}
