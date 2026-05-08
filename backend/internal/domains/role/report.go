package role

import "github.com/douglaswangome/choice_shipping/backend/internal/report"

func GenerateRolesReport(subtitle string, roles []*ReportRow) ([]byte, error) {
	m, err := report.NewReport(
		report.ReportConfig{
			Title:    "Roles Report",
			Subtitle: subtitle,
			LogoPath: "assets/logo.png",
			Address:  []string{"123 Main St", "Nairobi, Kenya"},
		},
	)
	if err != nil {
		return nil, err
	}

	colSizes := []int{4, 8}

	m.AddRows(report.TableHeader(colSizes, []string{"Name", "Description"}))

	for i, role := range roles {
		m.AddRows(report.TableRow(colSizes, []string{role.Name, role.Description}, i%2 == 1))
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}
	return doc.GetBytes(), nil
}
