package utils

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/lib/pq"
)

type IDParam struct {
	IsUUID    bool
	UUIDValue uuid.UUID
	IntValue  int64
}

func ReadIDParam(r *http.Request) (IDParam, error) {
	idParam := chi.URLParam(r, "id")
	if idParam == "" {
		return IDParam{}, errors.New("id param is missing")
	}

	if parsed, err := uuid.Parse(idParam); err == nil {
		return IDParam{IsUUID: true, UUIDValue: parsed}, nil
	}

	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil || id < 1 {
		return IDParam{}, errors.New("id param must be a valid UUID or a positive integer")
	}

	return IDParam{IsUUID: false, IntValue: id}, nil
}

func IsUniqueViolation(err error) bool {
	var pqErr *pq.Error
	return errors.As(err, &pqErr) && pqErr.Code == "23505"
}
