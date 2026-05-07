package delivery_note

import (
	"fmt"

	"github.com/douglaswangome/choice_shipping/backend/internal/report"
)

func GenerateDeliveryNotesReport(subtitle string, notes []*ReportRow) ([]byte, error) {
	m, err := report.NewReport(
		report.ReportConfig{
			Title:    "Delivery Note",
			Subtitle: subtitle,
			LogoPath: "assets/logo.png",
			Address:  []string{"123 Main St", "Nairobi, Kenya"},
		},
	)
	if err != nil {
		return nil, err
	}

	for _, note := range notes {
		// ── Party info row (delivered by | consignee) ──────────────────
		partyColSizes := []int{6, 6}

		m.AddRows(report.TableHeader(partyColSizes, []string{"Delivered By", "Consignee"}))
		m.AddRows(report.TableRow(partyColSizes, []string{
			fmt.Sprintf("%s\n%s", note.DeliveredBy, note.DeliveredByPhone),
			fmt.Sprintf("%s\n%s", note.ConsigneeName, note.ConsigneePhone),
		}, false))

		// ── Items table ────────────────────────────────────────────────
		itemColSizes := []int{6, 3, 3}
		m.AddRows(report.TableHeader(itemColSizes, []string{"Item", "Quantity", "Unit"}))

		for i, item := range note.Items {
			m.AddRows(report.TableRow(itemColSizes, []string{
				item.ItemName,
				fmt.Sprintf("%d", item.Quantity),
				item.UnitOfMeasureCode,
			}, i%2 == 1))
		}

		// ── Notes ──────────────────────────────────────────────────────
		if note.Notes != nil && *note.Notes != "" {
			m.AddRows(report.TableHeader([]int{12}, []string{"Notes"}))
			m.AddRows(report.TableRow([]int{12}, []string{*note.Notes}, false))
		}

		// ── Signature placeholder ──────────────────────────────────────
		// TODO: replace with actual staff user name once auth is implemented
		m.AddRows(report.TableHeader([]int{6, 6}, []string{"Released By", "Date"}))
		m.AddRows(report.TableRow([]int{6, 6}, []string{
			"________________________",
			note.DeliveredAt.Format("2006-01-02"),
		}, false))
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}

	return doc.GetBytes(), nil
}
