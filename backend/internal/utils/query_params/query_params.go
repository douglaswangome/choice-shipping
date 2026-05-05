package query_params

import "net/http"

type QueryParams struct {
	Pagination PaginationParams
	Sort       SortParams
	Search     SearchParams
	Filters    map[string][]string
}

func ReadQueryParams(r *http.Request, filterKeys ...string) QueryParams {
	return QueryParams{
		Pagination: ReadPaginationParams(r),
		Sort:       ReadSortParams(r),
		Search:     ReadSearchParams(r),
		Filters:    ReadFilters(r, filterKeys...),
	}
}
