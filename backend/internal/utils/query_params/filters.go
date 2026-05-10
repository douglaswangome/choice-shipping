package query_params

import (
	"fmt"
	"net/http"
	"strings"
	"time"
)

type FilterParam struct {
	Column string
	Value  any
}

func isTimestampRangeFilter(column string) bool {
	return strings.HasSuffix(column, "created_at") || strings.HasSuffix(column, "updated_at")
}

func parseRangeBounds(raw string) (string, string) {
	parts := strings.SplitN(raw, ",", 2)
	from := strings.TrimSpace(parts[0])
	to := ""
	if len(parts) == 2 {
		to = strings.TrimSpace(parts[1])
	}
	return from, to
}

func BuildFilterConditions(startIndex int, filters ...FilterParam) (string, []any, int) {
	if len(filters) == 0 {
		return "TRUE", []any{}, startIndex
	}

	conditions := make([]string, 0, len(filters))
	args := make([]any, 0, len(filters))
	index := startIndex

	for _, f := range filters {
		if f.Value == nil {
			continue
		}

		if slice, ok := f.Value.([]string); ok {
			if isTimestampRangeFilter(f.Column) {
				if len(slice) < 2 {
					continue
				}

				from := strings.TrimSpace(slice[0])
				to := strings.TrimSpace(slice[1])

				if from != "" {
					// If the client sends a date (YYYY-MM-DD), treat it as start-of-day.
					conditions = append(conditions, fmt.Sprintf("%s >= $%d::timestamptz", f.Column, index))
					args = append(args, coerceToRFC3339StartOfDay(from))
					index++
				}
				if to != "" {
					// IMPORTANT: users pick a date, expecting it to include the whole day.
					// Using `<= 2026-05-05` compares to midnight at the start of the day and
					// excludes everything after 00:00. So we use an exclusive upper bound:
					// created_at < (endDate + 1 day)
					conditions = append(conditions, fmt.Sprintf("%s < $%d::timestamptz", f.Column, index))
					args = append(args, coerceToRFC3339StartOfNextDay(to))
					index++
				}
				continue
			}

			if len(slice) == 0 {
				continue
			}

			placeholders := make([]string, 0, len(slice))
			for _, v := range slice {
				trimmed := strings.TrimSpace(v)
				if trimmed == "" {
					continue
				}
				placeholders = append(placeholders, fmt.Sprintf("$%d", index))
				args = append(args, trimmed)
				index++
			}

			if len(placeholders) == 0 {
				continue
			}

			if len(placeholders) == 1 {
				conditions = append(conditions, fmt.Sprintf("%s = %s", f.Column, placeholders[0]))
			} else {
				conditions = append(conditions, fmt.Sprintf(
					"%s IN (%s)", f.Column, strings.Join(placeholders, ", "),
				))
			}
			continue
		}

		strVal := fmt.Sprintf("%v", f.Value)
		if strVal == "" || strVal == "0" {
			continue
		}
		conditions = append(conditions, fmt.Sprintf("%s = $%d", f.Column, index))
		args = append(args, f.Value)
		index++
	}

	if len(conditions) == 0 {
		return "TRUE", []any{}, startIndex
	}

	return strings.Join(conditions, " AND "), args, index
}

// coerceToRFC3339StartOfDay takes either a full RFC3339 timestamp or a date
// in YYYY-MM-DD and returns an RFC3339 timestamp at start-of-day (local time).
// If parsing fails, it returns the raw input to preserve previous behavior.
func coerceToRFC3339StartOfDay(raw string) string {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return raw
	}
	if t, err := time.Parse(time.RFC3339, raw); err == nil {
		return t.Format(time.RFC3339)
	}
	if d, err := time.Parse("2006-01-02", raw); err == nil {
		return d.Format(time.RFC3339)
	}
	return raw
}

// coerceToRFC3339StartOfNextDay is used for inclusive date-range filtering.
// For a date `2026-05-05`, it returns `2026-05-06T00:00:00Z` (or local).
// If the input is a full RFC3339 timestamp, we keep it as-is and add 1 second
// only if it looks like a date-only value; otherwise, we assume the caller
// already provided the desired upper bound.
func coerceToRFC3339StartOfNextDay(raw string) string {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return raw
	}
	if _, err := time.Parse(time.RFC3339, raw); err == nil {
		// Treat explicit timestamps as exact bounds.
		return raw
	}
	if d, err := time.Parse("2006-01-02", raw); err == nil {
		return d.Add(24 * time.Hour).Format(time.RFC3339)
	}
	return raw
}

func ReadFilters(req *http.Request, keys ...string) map[string][]string {
	filters := make(map[string][]string)
	query := req.URL.Query()

	for _, key := range keys {
		if isTimestampRangeFilter(key) {
			values, hasKey := query[key]
			if !hasKey || len(values) == 0 {
				continue
			}

			from, to := parseRangeBounds(values[0])
			if from == "" && to == "" {
				continue
			}

			filters[key] = []string{from, to}
			continue
		}

		values := query[key]
		var cleanedValues []string

		for _, value := range values {
			for _, part := range strings.Split(value, ",") {
				trimmed := strings.TrimSpace(part)
				if trimmed != "" {
					cleanedValues = append(cleanedValues, trimmed)
				}
			}
		}

		if len(cleanedValues) > 0 {
			filters[key] = cleanedValues
		}
	}

	return filters
}

func FilterParamsFromMap(filters map[string][]string) []FilterParam {
	params := make([]FilterParam, 0, len(filters))
	for col, vals := range filters {
		params = append(params, FilterParam{Column: col, Value: vals})
	}
	return params
}
