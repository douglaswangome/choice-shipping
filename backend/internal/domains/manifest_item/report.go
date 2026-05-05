package manifest_item

import "github.com/douglaswangome/choice_shipping/backend/internal/report"

func GenerateManifestItemsReport(subtitle string, manifestItems []*ReportRow) ([]byte, error) {
	m, err := report.NewReport(
		report.ReportConfig{
			Title:    "Manifest Items Report",
			Subtitle: subtitle,
			LogoPath: "assets/logo.png",
			Address:  []string{"123 Main St", "Nairobi, Kenya"},
		},
	)
	if err != nil {
		return nil, err
	}

	colSizes := []int{4, 8}

	m.AddRows(report.TableHeader(colSizes, []string{"HBL", "Marks"}))

	for i, mi := range manifestItems {
		m.AddRows(report.TableRow(colSizes, []string{mi.HBL, mi.Marks}, i%2 == 1))
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}
	return doc.GetBytes(), nil
}
