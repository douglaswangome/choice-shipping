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

		// --- 1. BOXED HEADER SECTION (RED BOXES WITH GAP) ---
		// We use col.New(5.5) for boxes and col.New(1) for the space in between (Total = 12)
		m.AddRows(row.New(8).Add(
			col.New(5.5).Add(
				text.New("CONSIGNEE", props.Text{
					Size: 8, Style: fontstyle.Bold, Align: align.Center, Top: 2,
					Color: &props.Color{Red: 255, Green: 255, Blue: 255},
				}),
			).WithStyle(&props.Cell{
				BackgroundColor: brandRed,
				BorderType:      border.Full,
				BorderThickness: 0.5,
			}),
			col.New(1), // THE GAP BETWEEN BOXES
			col.New(5.5).Add(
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

		m.AddRows(row.New(15).Add(
			col.New(5.5).Add(
				text.New(fmt.Sprintf("Name: %s", note.ConsigneeName), props.Text{Size: 9, Top: 2, Left: 2}),
				text.New(fmt.Sprintf("Phone: %s", note.ConsigneePhone), props.Text{Size: 9, Top: 7, Left: 2}),
			).WithStyle(&props.Cell{
				BorderType:      border.Full,
				BorderThickness: 0.5,
			}),
			col.New(1), // THE GAP CONTINUED
			col.New(5.5).Add(
				text.New(fmt.Sprintf("Name: %s", rightPerson), props.Text{Size: 9, Top: 2, Left: 2}),
				text.New(fmt.Sprintf("Phone: %s", rightPhone), props.Text{Size: 9, Top: 7, Left: 2}),
			).WithStyle(&props.Cell{
				BorderType:      border.Full,
				BorderThickness: 0.5,
			}),
		))

		// --- SPACER BELOW BOXES ---
		m.AddRows(row.New(10))

		// --- 2. ITEMS TABLE ---
		// Standardized column sizes to 12 (7+3+2)
		itemCols := []int{7, 3, 2}
		m.AddRows(report.TableHeader(itemCols, []string{"Item Description", "Delivered Qty", "Unit"}))
		for j, item := range note.Items {
			m.AddRows(report.TableRow(itemCols, []string{
				item.ItemName,
				fmt.Sprintf("%d", item.Quantity),
				item.UnitOfMeasureCode,
			}, j%2 == 1))
		}

		// --- 3. NOTES ---
		if note.Notes != nil && *note.Notes != "" {
			m.AddRows(row.New(5)) // Spacer above notes
			m.AddRows(report.TableHeader([]int{12}, []string{"NOTES"}))
			m.AddRows(report.TableRow([]int{12}, []string{*note.Notes}, false))
		}

		// --- 4. SIGNATURE SECTION (PINNED TO BOTTOM) ---
		// We use a large row at the end to ensure this stays at the foot of the page
		m.AddRows(row.New(30).Add(
			col.New(6).Add(
				text.New("Received By:", props.Text{Size: 8, Style: fontstyle.Bold, Top: 10}),
				text.New(note.ReceivedBy, props.Text{Size: 9, Align: align.Left, Top: 15}),
				text.New("................................................", props.Text{Size: 9, Align: align.Left, Top: 17}),
			),
			col.New(6).Add(
				text.New("Date:", props.Text{Size: 8, Style: fontstyle.Bold, Top: 10}),
				text.New(note.DeliveredAt.Format("02-Jan-2006"), props.Text{Size: 9, Align: align.Left, Top: 15}),
				text.New("................................................", props.Text{Size: 9, Align: align.Left, Top: 17}),
			),
		))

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
