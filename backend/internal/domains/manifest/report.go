package manifest

import (
	"github.com/douglaswangome/choice_shipping/backend/internal/report"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
)

func GenerateManifestsReport(subtitle string, manifests []*ReportRow) ([]byte, error) {
	//horizontal := orientation.Horizontal

	m, err := report.NewReport(
		report.Config{
			Title:    "Manifests Report",
			Subtitle: subtitle,
			LogoPath: "assets/logo.png",
			Address:  []string{"123 Main St", "Nairobi, Kenya"},
			//Orientation: &horizontal,
		},
	)
	if err != nil {
		return nil, err
	}

	colSizes := []int{2, 2, 2, 2, 2, 2}

	m.AddRows(report.TableHeader(colSizes, []string{"Name", "Date", "CBM", "Weight", "Amount", "Groupage"}))

	for i, mf := range manifests {
		groupage := "No"
		if mf.Groupage == true {
			groupage = "Yes"
		}
		m.AddRows(report.TableRow(colSizes, []string{
			mf.Name,
			mf.Date,
			utils.DecimalToStringWithCommas(mf.CBM),
			utils.DecimalToStringWithCommas(mf.Weight),
			utils.DecimalToStringWithCommas(mf.Amount),
			groupage,
		}, i%2 == 1))
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}
	return doc.GetBytes(), nil
}
