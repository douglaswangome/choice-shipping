package party

import "github.com/douglaswangome/choice_shipping/backend/internal/report"

func GeneratePartiesReport(subtitle string, parties []*ReportRow) ([]byte, error) {
	m, err := report.NewReport(
		report.ReportConfig{
			Title:    "Parties Report",
			Subtitle: subtitle,
			LogoPath: "assets/logo.png",
			Address:  []string{"123 Main St", "Nairobi, Kenya"},
		},
	)
	if err != nil {
		return nil, err
	}

	colSizes := []int{6, 6}

	m.AddRows(report.TableHeader(colSizes, []string{"Name", "Phone Number"}))

	for i, p := range parties {
		m.AddRows(report.TableRow(colSizes, []string{p.Name, p.Phone}, i%2 == 1))
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}
	return doc.GetBytes(), nil
}
