package manifest

type Header struct {
	Name     string  `json:"name"`
	Groupage bool    `json:"groupage"`
	Remarks  *string `json:"remarks"`
	Date     string  `json:"date"`
	CBM      float64 `json:"cbm"`
	Weight   float64 `json:"weight"`
	Amount   float64 `json:"amount"`
}

type ExtractedParty struct {
	Name    string  `json:"name"`
	Contact *string `json:"contact"`
}

type ExtractedPort struct {
	City    *string `json:"city"`
	Country *string `json:"country"`
}

type ExtractedGood struct {
	Name          string `json:"name"`
	Quantity      int    `json:"quantity"`
	UnitOfMeasure string `json:"unit_of_measure"`
}

type ExtractedManifestItem struct {
	HBL             string          `json:"hbl"`
	Marks           string          `json:"marks"`
	ShippingOrders  []string        `json:"shipping_orders"`
	Shipper         ExtractedParty  `json:"shipper"`
	Goods           []ExtractedGood `json:"goods"`
	Quantity        float64         `json:"quantity"`
	CBM             float64         `json:"cbm"`
	Weight          float64         `json:"weight"`
	Consignee       ExtractedParty  `json:"consignee"`
	DestinationPort ExtractedPort   `json:"destination_port"`
	Amount          float64         `json:"amount"`
	Deposit         float64         `json:"deposit"`
	NeedDelivery    bool            `json:"need_delivery"`
	Remarks         *string         `json:"remarks"`
}

type PageData struct {
	PageNumber int                     `json:"page_number"`
	Header     *Header                 `json:"header"`
	Items      []ExtractedManifestItem `json:"items"`
}
