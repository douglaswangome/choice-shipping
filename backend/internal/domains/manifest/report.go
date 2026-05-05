package manifest

import "github.com/douglaswangome/choice_shipping/backend/internal/report"

func GenerateManifestsReport(subtitle string, manifests []*ReportRow) ([]byte, error) {
	m, err := report.NewReport(
		report.ReportConfig{
			Title:    "Manifests Report",
			Subtitle: subtitle,
			LogoPath: "assets/logo.png",
			Address:  []string{"123 Main St", "Nairobi, Kenya"},
		},
	)
	if err != nil {
		return nil, err
	}

	colSizes := []int{6, 6}

	m.AddRows(report.TableHeader(colSizes, []string{"Name", "Date"}))

	for i, mf := range manifests {
		m.AddRows(report.TableRow(colSizes, []string{mf.Name, mf.Date}, i%2 == 1))
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}
	return doc.GetBytes(), nil
}
