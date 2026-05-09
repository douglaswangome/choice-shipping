package report

import (
	"time"

	"github.com/douglaswangome/choice_shipping/backend/assets/fonts"
	"github.com/johnfercher/maroto/v2"
	"github.com/johnfercher/maroto/v2/pkg/components/col"
	"github.com/johnfercher/maroto/v2/pkg/components/image"
	"github.com/johnfercher/maroto/v2/pkg/components/line"
	"github.com/johnfercher/maroto/v2/pkg/components/row"
	"github.com/johnfercher/maroto/v2/pkg/components/text"
	"github.com/johnfercher/maroto/v2/pkg/config"
	"github.com/johnfercher/maroto/v2/pkg/consts/align"
	"github.com/johnfercher/maroto/v2/pkg/consts/fontstyle"
	"github.com/johnfercher/maroto/v2/pkg/consts/linestyle"
	"github.com/johnfercher/maroto/v2/pkg/consts/orientation"
	"github.com/johnfercher/maroto/v2/pkg/consts/pagesize"
	"github.com/johnfercher/maroto/v2/pkg/core"
	"github.com/johnfercher/maroto/v2/pkg/props"
)

type Config struct {
	Title       string
	Subtitle    string
	LogoPath    string
	Address     []string
	Orientation *orientation.Type
}

var (
	brandRed  = &props.Color{Red: 215, Green: 0, Blue: 15}
	white     = &props.Color{Red: 255, Green: 255, Blue: 255}
	nearBlack = &props.Color{Red: 30, Green: 30, Blue: 30}
	midGray   = &props.Color{Red: 110, Green: 110, Blue: 110}
	lightGray = &props.Color{Red: 170, Green: 170, Blue: 170}
	stripeBg  = &props.Color{Red: 245, Green: 248, Blue: 255}
	headerBg  = brandRed
)

func NewReport(cfg Config) (core.Maroto, error) {
	pageOrientation := orientation.Vertical
	if cfg.Orientation != nil {
		pageOrientation = *cfg.Orientation
	}

	pageConfig := config.NewBuilder().
		WithOrientation(pageOrientation).
		WithPageSize(pagesize.A4).
		WithLeftMargin(10).
		WithRightMargin(10).
		WithTopMargin(15).
		WithBottomMargin(15).
		WithCustomFonts(fonts.MulishFonts()).
		WithDefaultFont(&props.Font{Family: fonts.MulishFamily, Style: fontstyle.Normal, Size: 9}).
		WithPageNumber(props.PageNumber{
			Pattern: "Page {current} of {total}",
			Place:   props.Bottom,
			Family:  fonts.MulishFamily,
			Size:    7,
			Color:   midGray,
		}).
		Build()

	m := maroto.New(pageConfig)

	if err := m.RegisterHeader(
		buildHeaderTopRow(cfg),
		buildHeaderTitleRow(cfg),
	); err != nil {
		return nil, err
	}

	if err := m.RegisterFooter(buildFooter()); err != nil {
		return nil, err
	}
	return m, nil
}

func buildHeaderTopRow(cfg Config) core.Row {
	logoPart := col.New(3)
	if cfg.LogoPath != "" {
		logoPart.Add(image.NewFromFile(cfg.LogoPath, props.Rect{
			Center:  true,
			Percent: 75,
		}))
	}

	rightLines := []core.Component{}
	for i, addr := range cfg.Address {
		topOffset := float64(2 + i*5)
		rightLines = append(rightLines, text.New(addr, props.Text{
			Size:  7,
			Align: align.Right,
			Color: lightGray,
			Top:   topOffset,
		}))
	}

	return row.New(20).Add(
		logoPart,
		col.New(9).Add(rightLines...),
	)
}

func buildHeaderTitleRow(cfg Config) core.Row {
	return row.New(24).Add(
		col.New(12).Add(
			text.New(cfg.Title, props.Text{
				Style: fontstyle.Bold,
				Size:  13,
				Align: align.Center,
				Color: nearBlack,
				Top:   2,
			}),
			text.New(cfg.Subtitle, props.Text{
				Style: fontstyle.Italic,
				Size:  8,
				Align: align.Center,
				Color: midGray,
				Top:   10,
			}),
			text.New("Generated at "+time.Now().Format("02 January 2006  15:04"), props.Text{
				Style: fontstyle.Bold,
				Size:  8,
				Align: align.Center,
				Color: midGray,
				Top:   15,
			}),
		),
	)
}

func buildFooter() core.Row {
	return row.New(10).Add(
		col.New(12).Add(
			line.New(props.Line{
				Color:     lightGray,
				Thickness: 0.3,
				Style:     linestyle.Solid,
			}),
		),
	)
}

func TableHeader(colSizes []int, labels []string) core.Row {
	cols := make([]core.Col, len(labels))
	for i, label := range labels {
		cols[i] = col.New(colSizes[i]).Add(
			text.New(label, props.Text{
				Family: fonts.MulishFamily,
				Style:  fontstyle.Bold,
				Size:   9,
				Align:  align.Left,
				Color:  white,
				Top:    2.5,
				Left:   2,
			}),
		)
	}
	r := row.New(11)
	r.WithStyle(&props.Cell{BackgroundColor: headerBg})
	r.Add(cols...)
	return r
}

func TableRow(colSizes []int, values []string, stripe bool) core.Row {
	cols := make([]core.Col, len(values))
	for i, val := range values {
		cols[i] = col.New(colSizes[i]).Add(
			text.New(val, props.Text{
				Family: fonts.MulishFamily,
				Size:   9,
				Align:  align.Left,
				Color:  nearBlack,
				Top:    2.5,
				Left:   2,
			}),
		)
	}
	r := row.New(10)
	if stripe {
		r.WithStyle(&props.Cell{BackgroundColor: stripeBg})
	}
	r.Add(cols...)
	return r
}
