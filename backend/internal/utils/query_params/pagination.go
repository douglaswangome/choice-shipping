package query_params

import (
	"net/http"
	"strconv"
)

type PaginatedResponse[T any] struct {
	Content []T            `json:"content"`
	Page    int            `json:"page"`
	Size    int            `json:"size"`
	Total   PaginatedTotal `json:"total"`
}

type PaginatedTotal struct {
	Pages int `json:"pages"`
	Items int `json:"items"`
}

type PaginationParams struct {
	Page int
	Size int
}

func NewPaginatedResponse[T any](content []T, params PaginationParams, totalItems int) PaginatedResponse[T] {
	totalPages := totalItems / params.Size
	if totalItems%params.Size != 0 {
		totalPages++
	}

	return PaginatedResponse[T]{
		Content: content,
		Page:    params.Page,
		Size:    params.Size,
		Total: PaginatedTotal{
			Pages: totalPages,
			Items: totalItems,
		},
	}
}

func ReadPaginationParams(req *http.Request) PaginationParams {
	page := readIntParam(req, "page", 1)
	size := readIntParam(req, "size", 10)

	if size > 100 {
		size = 100
	}
	if size < 1 {
		size = 10
	}
	if page < 1 {
		page = 1
	}

	return PaginationParams{
		Page: page,
		Size: size,
	}
}

func readIntParam(req *http.Request, key string, fallback int) int {
	value := req.URL.Query().Get(key)
	if value == "" {
		return fallback
	}
	parsed, err := strconv.Atoi(value)
	if err != nil {
		return fallback
	}
	return parsed
}
