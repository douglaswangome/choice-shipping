package delivery_note

import (
	"fmt"

	"github.com/douglaswangome/choice_shipping/backend/internal/report"
	"github.com/johnfercher/maroto/v2/pkg/components/col"
	"github.com/johnfercher/maroto/v2/pkg/components/row"
	"github.com/johnfercher/maroto/v2/pkg/components/text"
	"github.com/johnfercher/maroto/v2/pkg/consts/align"
	"github.com/johnfercher/maroto/v2/pkg/consts/border"
	"github.com/johnfercher/maroto/v2/pkg/consts/fontstyle"
	"github.com/johnfercher/maroto/v2/pkg/props"
)

func GenerateDeliveryNotesReport(subtitle string, notes []*ReportRow) ([]byte, error) {
	m, err := report.NewReport(
		report.Config{
			Title:    "Delivery Note",
			Subtitle: subtitle,
			LogoPath: "assets/logo.png",
			Address:  []string{"123 Main St", "Nairobi, Kenya"},
		},
	)
	if err != nil {
		return nil, err
	}

	brandRed := &props.Color{Red: 215, Green: 0, Blue: 15}

	for i, note := range notes {
		rightLabel := "DELIVERED BY"
		rightPerson := note.DeliveredBy
		rightPhone := note.DeliveredByPhone
		if note.IsCollection {
			rightLabel = "COLLECTED BY"
		}

		// label row
		m.AddRows(row.New(8).Add(
			col.New(5).Add(
				text.New("CONSIGNEE", props.Text{
					Size: 8, Style: fontstyle.Bold, Align: align.Center, Top: 2,
					Color: &props.Color{Red: 255, Green: 255, Blue: 255},
				}),
			).WithStyle(&props.Cell{
				BackgroundColor: brandRed,
				BorderType:      border.Full,
				BorderThickness: 0.5,
			}),
			col.New(2), // gap
			col.New(5).Add(
				text.New(rightLabel, props.Text{
					Size: 8, Style: fontstyle.Bold, Align: align.Center, Top: 2,
					Color: &props.Color{Red: 255, Green: 255, Blue: 255},
				}),
			).WithStyle(&props.Cell{
				BackgroundColor: brandRed,
				BorderType:      border.Full,
				BorderThickness: 0.5,
			}),
		))

		// content row
		m.AddRows(row.New(15).Add(
			col.New(5).Add(
				text.New(fmt.Sprintf("Name: %s", note.ConsigneeName), props.Text{Size: 9, Top: 2, Left: 2}),
				text.New(fmt.Sprintf("Phone: %s", note.ConsigneePhone), props.Text{Size: 9, Top: 7, Left: 2}),
			).WithStyle(&props.Cell{
				BorderType:      border.Full,
				BorderThickness: 0.5,
			}),
			col.New(2), // gap
			col.New(5).Add(
				text.New(fmt.Sprintf("Name: %s", rightPerson), props.Text{Size: 9, Top: 2, Left: 2}),
				text.New(fmt.Sprintf("Phone: %s", rightPhone), props.Text{Size: 9, Top: 7, Left: 2}),
			).WithStyle(&props.Cell{
				BorderType:      border.Full,
				BorderThickness: 0.5,
			}),
		))

		m.AddRows(row.New(10))

		itemCols := []int{7, 3, 2}
		m.AddRows(report.TableHeader(itemCols, []string{"Item Description", "Delivered Qty", "Unit"}))
		for j, item := range note.Items {
			m.AddRows(report.TableRow(itemCols, []string{
				item.ItemName,
				fmt.Sprintf("%d", item.Quantity),
				item.UnitOfMeasureCode,
			}, j%2 == 1))
		}

		if note.Notes != nil && *note.Notes != "" {
			m.AddRows(row.New(5)) // Spacer above notes
			m.AddRows(report.TableHeader([]int{12}, []string{"NOTES"}))
			m.AddRows(report.TableRow([]int{12}, []string{*note.Notes}, false))
		}

		receivedBy := ""
		if note.ReceivedBy != nil {
			receivedBy = *note.ReceivedBy
		}

		signatureRow := row.New(30).Add(
			col.New(6).Add(
				text.New("Date:", props.Text{Size: 8, Style: fontstyle.Bold, Top: 10}),
				text.New(note.DeliveredAt.Format("02-Jan-2006"), props.Text{Size: 9, Align: align.Left, Top: 15}),
				text.New("................................................", props.Text{Size: 9, Align: align.Left, Top: 17}),
			),
		)

		if note.ReceivedBy != nil {
			signatureRow = row.New(30).Add(
				col.New(6).Add(
					text.New("Received By:", props.Text{Size: 8, Style: fontstyle.Bold, Top: 10}),
					text.New(receivedBy, props.Text{Size: 9, Align: align.Left, Top: 15}),
					text.New("................................................", props.Text{Size: 9, Align: align.Left, Top: 17}),
				),
				col.New(6).Add(
					text.New("Date:", props.Text{Size: 8, Style: fontstyle.Bold, Top: 10}),
					text.New(note.DeliveredAt.Format("02-Jan-2006"), props.Text{Size: 9, Align: align.Left, Top: 15}),
					text.New("................................................", props.Text{Size: 9, Align: align.Left, Top: 17}),
				),
			)
		}

		m.AddRows(signatureRow)
		// --- 5. PAGE BREAK ---
		if i < len(notes)-1 {
			report.AddPageBreak(m)
		}
	}

	doc, err := m.Generate()
	if err != nil {
		return nil, err
	}

	return doc.GetBytes(), nil
}
