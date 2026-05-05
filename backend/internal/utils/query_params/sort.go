package query_params

import (
	"fmt"
	"net/http"
	"strings"
)

type SortParams struct {
	By        string
	Direction string // "asc" or "desc"
}

func ReadSortParams(req *http.Request) SortParams {
	sort := req.URL.Query().Get("sort")
	if sort == "" {
		return SortParams{By: "", Direction: "asc"}
	}

	parts := strings.Split(sort, ",")
	by := parts[0]
	direction := "asc"
	if len(parts) == 2 && parts[1] == "desc" {
		direction = "desc"
	}

	return SortParams{By: by, Direction: direction}
}

func BuildSortClause(sortBy, sortDirection, defaultSort string, allowed map[string]bool) string {
	if sortBy == "" || !allowed[sortBy] {
		return defaultSort
	}

	dir := "ASC"
	if sortDirection == "desc" {
		dir = "DESC"
	}

	return fmt.Sprintf("%s %s", sortBy, dir)
}
