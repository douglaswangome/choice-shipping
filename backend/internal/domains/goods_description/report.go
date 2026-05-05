package goods_description

import (
	"fmt"

	"github.com/douglaswangome/choice_shipping/backend/internal/report"
)

func GenerateGoodsDescriptionsReport(subtitle string, goodsDescriptions []*ReportRow) ([]byte, error) {
	m, err := report.NewReport(
		report.ReportConfig{
			Title:    "Goods Descriptions Report",
			Subtitle: subtitle,
			LogoPath: "assets/logo.png",
			Address:  []string{"123 Main St", "Nairobi, Kenya"},
		},
	)
	if err != nil {
		return nil, err
	}

	colSizes := []int{6, 2, 2, 2}

	m.AddRows(report.TableHeader(colSizes, []string{"Name", "Qty", "UOM", "Delivered"}))

	for i, g := range goodsDescriptions {
		m.AddRows(report.TableRow(
			colSizes,
			[]string{g.Name, fmt.Sprintf("%d", g.Quantity), g.UnitOfMeasureCode, fmt.Sprintf("%d", g.DeliveredQuantity)},
			i%2 == 1,
		))
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}
	return doc.GetBytes(), nil
}
