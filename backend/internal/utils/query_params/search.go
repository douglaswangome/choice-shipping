package query_params

import (
	"fmt"
	"net/http"
	"strings"
)

type SearchParams struct {
	Q string
}

func ReadSearchParams(req *http.Request) SearchParams {
	q := strings.TrimSpace(req.URL.Query().Get("q"))
	return SearchParams{Q: q}
}

func BuildSearchCondition(q string, startIndex int, columns ...string) (string, []any, int) {
	if q == "" || len(columns) == 0 {
		return "TRUE", []any{}, startIndex
	}

	pattern := "%" + q + "%"
	conditions := make([]string, 0, len(columns))
	args := make([]any, 0, len(columns))
	index := startIndex

	for _, col := range columns {
		conditions = append(conditions, fmt.Sprintf("%s ILIKE $%d", col, index))
		args = append(args, pattern)
		index++
	}

	return "(" + strings.Join(conditions, " OR ") + ")", args, index
}
