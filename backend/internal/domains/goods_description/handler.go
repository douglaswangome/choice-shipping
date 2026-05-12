package goods_description

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

type Handler struct {
	Logger *log.Logger
	Repo   Repository
}

func NewGoodsDescriptionHandler(logger *log.Logger, repo Repository) *Handler {
	return &Handler{
		Logger: logger,
		Repo:   repo,
	}
}

func toGoodsDescriptionResponse(goodsDescription *GoodsDescription) *Response {
	return &Response{
		ID:                goodsDescription.ID,
		ManifestItemID:    goodsDescription.ManifestItemID,
		Name:              goodsDescription.Name,
		Quantity:          goodsDescription.Quantity,
		UnitOfMeasureCode: goodsDescription.UnitOfMeasureCode,
		DeliveredQuantity: goodsDescription.DeliveredQuantity,
	}
}

func (h *Handler) HandleCreateGoodsDescription(w http.ResponseWriter, req *http.Request) {
	var createRequest CreateGoodsDescriptionRequest
	err := json.NewDecoder(req.Body).Decode(&createRequest)
	if err != nil {
		h.Logger.Println("Error decoding create goods description request:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	goodsDescription, err := NewGoodsDescription(
		createRequest.ManifestItemID,
		createRequest.Name,
		createRequest.Quantity,
		createRequest.UnitOfMeasureCode,
	)
	if err != nil {
		h.Logger.Println("Error creating goods description:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	created, err := h.Repo.CreateGoodsDescription(req.Context(), goodsDescription)
	if err != nil {
		h.Logger.Println("Error creating goods description:", err)
		if !utils.IsUniqueViolation(err) {
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "goods description already exists"})
			return
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	_ = utils.WriteJson(w, http.StatusCreated, utils.Envelope{"goods_description": toGoodsDescriptionResponse(created)})
}

func (h *Handler) HandleGetGoodsDescriptionByID(w http.ResponseWriter, req *http.Request) {
	goodsDescription, err := h.getGoodsDescriptionByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting goods description by ID:", err)
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"goods_description": toGoodsDescriptionResponse(goodsDescription)})
}

func (h *Handler) HandleListGoodsDescriptions(w http.ResponseWriter, req *http.Request) {
	query := query_params.ReadQueryParams(req, "manifest_item_id")

	goodsDescriptions, count, err := h.Repo.ListGoodsDescriptions(query)
	if err != nil {
		h.Logger.Println("Error listing goods descriptions:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(goodsDescriptions))
	for _, g := range goodsDescriptions {
		content = append(content, toGoodsDescriptionResponse(g))
	}

	response := query_params.NewPaginatedResponse(content, query.Pagination, count)
	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"goods_descriptions": response})
}

func (h *Handler) HandleListAllGoodsDescriptions(w http.ResponseWriter, _ *http.Request) {
	goodsDescriptions, err := h.Repo.ListAllGoodsDescriptions()
	if err != nil {
		h.Logger.Println("Error listing all goods descriptions:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(goodsDescriptions))
	for _, g := range goodsDescriptions {
		content = append(content, toGoodsDescriptionResponse(g))
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"goods_descriptions": content})
}

func (h *Handler) HandleExportGoodsDescriptions(w http.ResponseWriter, req *http.Request) {
	var body struct {
		IDs      []uuid.UUID `json:"ids"`
		Subtitle string      `json:"subtitle"`
	}

	err := json.NewDecoder(req.Body).Decode(&body)
	if err != nil {
		h.Logger.Println("Error decoding body:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid body payloadcc"})
		return
	}

	query := query_params.ReadQueryParams(req, "manifest_item_id")

	goodsDescriptions, err := h.loadGoodsDescriptionsForExport(body.IDs, query)
	if err != nil {
		h.Logger.Println("Error loading goods descriptions for export:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	reportRows := h.buildGoodsDescriptionReportRows(goodsDescriptions)

	pdfBytes, err := GenerateGoodsDescriptionsReport(body.Subtitle, reportRows)
	if err != nil {
		h.Logger.Println("Error generating report:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	filename := fmt.Sprintf("goods_descriptions_report_%s.pdf", time.Now().Format("20060102150405"))
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(pdfBytes)
}

func (h *Handler) loadGoodsDescriptionsForExport(ids []uuid.UUID, query query_params.QueryParams) ([]*GoodsDescription, error) {
	if len(ids) == 0 {
		goodsDescriptions, _, err := h.Repo.ListGoodsDescriptions(query)
		return goodsDescriptions, err
	}

	goodsDescriptions := make([]*GoodsDescription, 0, len(ids))
	for _, id := range ids {
		goodsDescription, err := h.Repo.GetGoodsDescriptionByID(id)
		if err != nil {
			h.Logger.Println("Error getting goods description by ID:", err)
			return nil, err
		}
		goodsDescriptions = append(goodsDescriptions, goodsDescription)
	}

	return goodsDescriptions, nil
}

func (h *Handler) buildGoodsDescriptionReportRows(goodsDescriptions []*GoodsDescription) []*ReportRow {
	rows := make([]*ReportRow, 0, len(goodsDescriptions))
	for _, g := range goodsDescriptions {
		rows = append(rows, &ReportRow{
			Name:              g.Name,
			Quantity:          g.Quantity,
			UnitOfMeasureCode: g.UnitOfMeasureCode,
			DeliveredQuantity: g.DeliveredQuantity,
		})
	}
	return rows
}

func (h *Handler) getGoodsDescriptionByIDParam(w http.ResponseWriter, req *http.Request) (*GoodsDescription, error) {
	goodsDescriptionID, err := utils.ReadIDParam(req)
	if err != nil {
		h.Logger.Println("Error reading goods description ID param:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	if !goodsDescriptionID.IsUUID {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid goods description ID"})
		return nil, errors.New("invalid goods description ID")
	}

	existing, err := h.Repo.GetGoodsDescriptionByID(goodsDescriptionID.UUIDValue)
	if err != nil {
		h.Logger.Println("Error getting goods description by ID:", err)
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "goods description does not exist"})
			return nil, nil
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	return existing, nil
}
