package utils

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/shopspring/decimal"
)

type Envelope map[string]interface{}

func WriteJson(w http.ResponseWriter, status int, data Envelope) error {
	js, err := json.MarshalIndent(data, "", "  ")
	if err != nil {
		return err
	}

	js = append(js, '\n')

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_, err = w.Write(js)
	if err != nil {
		return err
	}

	return nil
}

func DecimalToStringWithCommas(d decimal.Decimal) string {
	// Format to 2 decimal places
	s := d.StringFixed(2)

	parts := strings.Split(s, ".")
	intPart := parts[0]

	// Handle negative numbers
	negative := false
	if len(intPart) > 0 && intPart[0] == '-' {
		negative = true
		intPart = intPart[1:]
	}

	n := len(intPart)
	if n <= 3 {
		if negative {
			return "-" + s
		}
		return s
	}

	var out []byte
	pre := n % 3
	if pre > 0 {
		out = append(out, intPart[:pre]...)
		if n > pre {
			out = append(out, ',')
		}
	}
	for i := pre; i < n; i += 3 {
		out = append(out, intPart[i:i+3]...)
		if i+3 < n {
			out = append(out, ',')
		}
	}
	if len(parts) > 1 {
		out = append(out, '.')
		out = append(out, parts[1]...)
	}

	if negative {
		return "-" + string(out)
	}
	return string(out)
}
