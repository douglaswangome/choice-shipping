package dest_port

import "github.com/douglaswangome/choice_shipping/backend/internal/report"

func GenerateDestPortsReport(subtitle string, destPorts []*ReportRow) ([]byte, error) {
	m, err := report.NewReport(
		report.ReportConfig{
			Title:    "Destination Ports Report",
			Subtitle: subtitle,
			LogoPath: "assets/logo.png",
			Address:  []string{"123 Main St", "Nairobi, Kenya"},
		},
	)
	if err != nil {
		return nil, err
	}

	colSizes := []int{6, 6}

	m.AddRows(report.TableHeader(colSizes, []string{"City", "Country"}))

	for i, d := range destPorts {
		m.AddRows(report.TableRow(colSizes, []string{d.City, d.Country}, i%2 == 1))
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}
	return doc.GetBytes(), nil
}
