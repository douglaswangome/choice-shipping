package global

import (
	"database/sql/driver"
	"errors"
	"fmt"
	"strings"
	"time"
)

type Date struct {
	time.Time
}

const DateFormat = "2006-01-02"

func (d *Date) UnmarshalJSON(b []byte) (err error) {
	s := strings.Trim(string(b), `"`)

	err = ValidateDate(s)
	if err != nil {
		return err
	}

	t, _ := time.Parse(DateFormat, s)
	d.Time = t
	return nil
}

func (d *Date) MarshalJSON() ([]byte, error) {
	return []byte(`"` + d.Format(DateFormat) + `"`), nil
}

func (d *Date) Value() (driver.Value, error) {
	if d.Time.IsZero() {
		return nil, nil
	}
	return d.Time.Format(DateFormat), nil
}

func (d *Date) Scan(value interface{}) error {
	if value == nil {
		d.Time = time.Time{}
		return nil
	}

	if v, ok := value.(time.Time); ok {
		d.Time = v
		return nil
	}

	if v, ok := value.(string); ok {
		parsed, err := time.Parse(DateFormat, v)
		if err != nil {
			_ = fmt.Errorf("cannot parse date: %s", v)
			return errors.New("cannot parse date")
		}
		d.Time = parsed
		return nil
	}

	if v, ok := value.([]byte); ok {
		parsed, err := time.Parse(DateFormat, string(v))
		if err != nil {
			_ = fmt.Errorf("cannot parse date: %s", string(v))
			return errors.New("cannot parse date")
		}
		d.Time = parsed
		return nil
	}

	return errors.New("cannot parse date")
}

func ValidateDate(s string) error {
	s = strings.TrimSpace(s)
	if s == "" {
		return errors.New("date cannot be empty")
	}
	_, err := time.Parse(DateFormat, s)
	if err != nil {
		return errors.New("invalid date format, expected YYYY-MM-DD")
	}
	return nil
}
