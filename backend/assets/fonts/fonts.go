package fonts

import (
	"embed"

	"github.com/johnfercher/maroto/v2/pkg/consts/fontstyle"
	"github.com/johnfercher/maroto/v2/pkg/core/entity"
)

//go:embed *.ttf
var fontAssets embed.FS

const MulishFamily = "mulish"

func MulishFonts() []*entity.CustomFont {
	bold, _ := fontAssets.ReadFile("Mulish-Bold.ttf")
	boldItalic, _ := fontAssets.ReadFile("Mulish-BoldItalic.ttf")
	italic, _ := fontAssets.ReadFile("Mulish-Italic.ttf")
	regular, _ := fontAssets.ReadFile("Mulish-Regular.ttf")

	return []*entity.CustomFont{
		{Family: MulishFamily, Style: fontstyle.Normal, Bytes: regular},
		{Family: MulishFamily, Style: fontstyle.Bold, Bytes: bold},
		{Family: MulishFamily, Style: fontstyle.Italic, Bytes: italic},
		{Family: MulishFamily, Style: fontstyle.BoldItalic, Bytes: boldItalic},
	}
}
