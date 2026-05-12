package manifest_item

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

func NewManifestItemHandler(logger *log.Logger, repo Repository) *Handler {
	return &Handler{
		Logger: logger,
		Repo:   repo,
	}
}

func toManifestItemResponse(manifestItem *ManifestItem) *Response {
	return &Response{
		ID:             manifestItem.ID,
		ManifestID:     manifestItem.ManifestID,
		HBL:            manifestItem.HBL,
		Marks:          manifestItem.Marks,
		ShippingOrders: manifestItem.ShippingOrders,
		ForceShipper:   manifestItem.ForceShipper,
		ShipperID:      manifestItem.ShipperID,
		Quantity:       manifestItem.Quantity,
		CBM:            manifestItem.CBM,
		Weight:         manifestItem.Weight,
		ForceConsignee: manifestItem.ForceConsignee,
		ConsigneeID:    manifestItem.ConsigneeID,
		DestPortID:     manifestItem.DestPortID,
		Amount:         manifestItem.Amount,
		Deposit:        manifestItem.Deposit,
		NeedDelivery:   manifestItem.NeedDelivery,
		Remarks:        manifestItem.Remarks,
		DeliveryStatus: manifestItem.DeliveryStatus,
		MessageStatus:  manifestItem.MessageStatus,
	}
}

func (h *Handler) HandleCreateManifestItem(w http.ResponseWriter, req *http.Request) {
	var createRequest CreateManifestItemRequest
	err := json.NewDecoder(req.Body).Decode(&createRequest)
	if err != nil {
		h.Logger.Println("Error decoding create manifest item request:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	manifestItem, err := NewManifestItem(
		createRequest.ManifestID,
		createRequest.HBL,
		createRequest.Marks,
		createRequest.ShippingOrders,
		createRequest.ShipperID,
		createRequest.Quantity,
		createRequest.CBM,
		createRequest.Weight,
		createRequest.ConsigneeID,
		createRequest.DestPortID,
		createRequest.Amount,
		createRequest.Deposit,
		createRequest.NeedDelivery,
		createRequest.Remarks,
	)
	if err != nil {
		h.Logger.Println("Error creating manifest item:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	created, err := h.Repo.CreateManifestItem(req.Context(), manifestItem)
	if err != nil {
		h.Logger.Println("Error creating manifest item:", err)
		if !utils.IsUniqueViolation(err) {
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "manifest item already exists"})
			return
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	_ = utils.WriteJson(w, http.StatusCreated, utils.Envelope{"manifest_item": toManifestItemResponse(created)})
}

func (h *Handler) HandleGetManifestItemByID(w http.ResponseWriter, req *http.Request) {
	manifestItem, err := h.getManifestItemByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting manifest item by ID:", err)
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"manifest_item": toManifestItemResponse(manifestItem)})
}

func (h *Handler) HandleListManifestItems(w http.ResponseWriter, req *http.Request) {
	query := query_params.ReadQueryParams(req, "manifest_id", "shipper_id", "consignee_id", "delivery_status", "message_status", "created_at")

	manifestItems, count, err := h.Repo.ListManifestItems(query)
	if err != nil {
		h.Logger.Println("Error listing manifest items:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(manifestItems))
	for _, mi := range manifestItems {
		content = append(content, toManifestItemResponse(mi))
	}

	response := query_params.NewPaginatedResponse(content, query.Pagination, count)
	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"manifest_items": response})
}

func (h *Handler) HandleListAllManifestItems(w http.ResponseWriter, _ *http.Request) {
	manifestItems, err := h.Repo.ListAllManifestItems()
	if err != nil {
		h.Logger.Println("Error listing all manifest items:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(manifestItems))
	for _, mi := range manifestItems {
		content = append(content, toManifestItemResponse(mi))
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"manifest_items": content})
}

func (h *Handler) HandleExportManifestItems(w http.ResponseWriter, req *http.Request) {
	var body struct {
		IDs      []uuid.UUID `json:"ids"`
		Subtitle string      `json:"subtitle"`
	}

	err := json.NewDecoder(req.Body).Decode(&body)
	if err != nil {
		h.Logger.Println("Error decoding body:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid body payload"})
		return
	}

	query := query_params.ReadQueryParams(req, "manifest_id", "shipper_id", "consignee_id", "delivery_status", "message_status", "created_at")

	manifestItems, err := h.loadManifestItemsForExport(body.IDs, query)
	if err != nil {
		h.Logger.Println("Error loading manifest items for export:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	reportRows := h.buildManifestItemReportRows(manifestItems)

	pdfBytes, err := GenerateManifestItemsReport(body.Subtitle, reportRows)
	if err != nil {
		h.Logger.Println("Error generating report:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	filename := fmt.Sprintf("manifest_items_report_%s.pdf", time.Now().Format("20060102150405"))
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(pdfBytes)
}

func (h *Handler) loadManifestItemsForExport(ids []uuid.UUID, query query_params.QueryParams) ([]*ManifestItem, error) {
	if len(ids) == 0 {
		manifestItems, _, err := h.Repo.ListManifestItems(query)
		return manifestItems, err
	}

	manifestItems := make([]*ManifestItem, 0, len(ids))
	for _, id := range ids {
		manifestItem, err := h.Repo.GetManifestItemByID(id)
		if err != nil {
			h.Logger.Println("Error getting manifest item by ID:", err)
			return nil, err
		}
		manifestItems = append(manifestItems, manifestItem)
	}

	return manifestItems, nil
}

func (h *Handler) buildManifestItemReportRows(manifestItems []*ManifestItem) []*ReportRow {
	rows := make([]*ReportRow, 0, len(manifestItems))
	for _, mi := range manifestItems {
		rows = append(rows, &ReportRow{
			HBL:   mi.HBL,
			Marks: mi.Marks,
		})
	}
	return rows
}

func (h *Handler) getManifestItemByIDParam(w http.ResponseWriter, req *http.Request) (*ManifestItem, error) {
	manifestItemID, err := utils.ReadIDParam(req)
	if err != nil {
		h.Logger.Println("Error reading manifest item ID param:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	if !manifestItemID.IsUUID {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid manifest item ID"})
		return nil, errors.New("invalid manifest item ID")
	}

	existing, err := h.Repo.GetManifestItemByID(manifestItemID.UUIDValue)
	if err != nil {
		h.Logger.Println("Error getting manifest item by ID:", err)
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "manifest item does not exist"})
			return nil, nil
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	return existing, nil
}
