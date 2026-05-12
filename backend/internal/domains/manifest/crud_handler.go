package manifest

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/domains/dest_port"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/goods_description"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/manifest_item"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/party"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils/query_params"
	"github.com/google/uuid"
)

func toManifestResponse(manifest *Manifest) *Response {
	return &Response{
		ID:       manifest.ID,
		Name:     manifest.Name,
		Groupage: manifest.Groupage,
		Remarks:  manifest.Remarks,
		Date:     manifest.Date,
		CBM:      manifest.CBM,
		Weight:   manifest.Weight,
		Amount:   manifest.Amount,
	}
}

func (h *Handler) HandleCreateManifest(w http.ResponseWriter, req *http.Request) {
	var createRequest CreateManifestRequest
	err := json.NewDecoder(req.Body).Decode(&createRequest)
	if err != nil {
		h.Logger.Println("Error decoding create manifest request:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	manifest, err := NewManifest(
		createRequest.Header.Name,
		createRequest.Header.Groupage,
		createRequest.Header.Remarks,
		createRequest.Header.Date,
		createRequest.Header.CBM,
		createRequest.Header.Weight,
		createRequest.Header.Amount,
	)
	if err != nil {
		h.Logger.Println("Error creating manifest:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	createdManifest, err := h.Repo.CreateManifest(req.Context(), manifest)
	if err != nil {
		h.Logger.Println("Error creating manifest:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	for _, item := range createRequest.Items {
		shipper, err := h.resolveOrCreateParty(req.Context(), item.Shipper, true, false)
		if err != nil {
			h.Logger.Println("Error resolving or creating shipper party:", err)
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
			return
		}

		consignee, err := h.resolveOrCreateParty(req.Context(), item.Consignee, false, true)
		if err != nil {
			h.Logger.Println("Error resolving or creating consignee party:", err)
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
			return
		}

		destPort, err := h.resolveOrCreateDestPort(req.Context(), item.DestinationPort)
		if err != nil {
			h.Logger.Println("Error resolving or creating dest port party:", err)
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
			return
		}

		manifestItem, err := manifest_item.NewManifestItem(
			createdManifest.ID,
			item.HBL,
			item.Marks,
			item.ShippingOrders,
			shipper.ID,
			item.Quantity,
			item.CBM,
			item.Weight,
			consignee.ID,
			destPort.ID,
			item.Amount,
			item.Deposit,
			item.NeedDelivery,
			item.Remarks,
		)
		if err != nil {
			h.Logger.Println("Error creating manifest item:", err)
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
			return
		}

		createdManifestItem, err := h.ManifestItemRepo.CreateManifestItem(req.Context(), manifestItem)
		if err != nil {
			h.Logger.Println("Error creating manifest item:", err)
			_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
			return
		}

		for _, goodsDescription := range item.Goods {
			goods, err := goods_description.NewGoodsDescription(
				createdManifestItem.ID,
				goodsDescription.Name,
				goodsDescription.Quantity,
				goodsDescription.UnitOfMeasure,
			)
			if err != nil {
				h.Logger.Println("Error creating goods description:", err)
				_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
				return
			}

			_, err = h.GoodsDescriptionRepo.CreateGoodsDescription(req.Context(), goods)
			if err != nil {
				h.Logger.Println("Error creating goods description:", err)
				_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
				return
			}
		}
	}

	_ = utils.WriteJson(w, http.StatusCreated, utils.Envelope{"manifest": toManifestResponse(createdManifest)})
}

func (h *Handler) HandleGetManifestByID(w http.ResponseWriter, req *http.Request) {
	manifest, err := h.getManifestByIDParam(w, req)
	if err != nil {
		h.Logger.Println("Error getting manifest by ID:", err)
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"manifest": toManifestResponse(manifest)})
}

func (h *Handler) HandleListManifests(w http.ResponseWriter, req *http.Request) {
	query := query_params.ReadQueryParams(req, "date", "groupage", "created_at")

	manifests, count, err := h.Repo.ListManifests(query)
	if err != nil {
		h.Logger.Println("Error listing manifests:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(manifests))
	for _, mf := range manifests {
		content = append(content, toManifestResponse(mf))
	}

	response := query_params.NewPaginatedResponse(content, query.Pagination, count)
	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"manifests": response})
}

func (h *Handler) HandleListAllManifests(w http.ResponseWriter, _ *http.Request) {
	manifests, err := h.Repo.ListAllManifests()
	if err != nil {
		h.Logger.Println("Error listing all manifests:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	content := make([]*Response, 0, len(manifests))
	for _, mf := range manifests {
		content = append(content, toManifestResponse(mf))
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"manifests": content})
}

func (h *Handler) HandleExportManifests(w http.ResponseWriter, req *http.Request) {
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

	// Allow filtering by created_at range (expects: created_at=YYYY-MM-DD,YYYY-MM-DD)
	query := query_params.ReadQueryParams(req, "date", "groupage", "created_at")

	manifests, err := h.loadManifestsForExport(body.IDs, query)
	if err != nil {
		h.Logger.Println("Error loading manifests for export:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	reportRows := h.buildManifestReportRows(manifests)

	pdfBytes, err := GenerateManifestsReport(body.Subtitle, reportRows)
	if err != nil {
		h.Logger.Println("Error generating report:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	filename := fmt.Sprintf("manifests_report_%s.pdf", time.Now().Format("20060102150405"))
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(pdfBytes)
}

func (h *Handler) loadManifestsForExport(ids []uuid.UUID, query query_params.QueryParams) ([]*Manifest, error) {
	if len(ids) == 0 {
		manifests, _, err := h.Repo.ListManifests(query)
		return manifests, err
	}

	manifests := make([]*Manifest, 0, len(ids))
	for _, id := range ids {
		manifest, err := h.Repo.GetManifestByID(id)
		if err != nil {
			h.Logger.Println("Error getting manifest by ID:", err)
			return nil, err
		}
		manifests = append(manifests, manifest)
	}

	return manifests, nil
}

func (h *Handler) buildManifestReportRows(manifests []*Manifest) []*ReportRow {
	rows := make([]*ReportRow, 0, len(manifests))
	for _, mf := range manifests {
		rows = append(rows, &ReportRow{
			Name:     mf.Name,
			Date:     mf.Date,
			CBM:      mf.CBM,
			Weight:   mf.Weight,
			Amount:   mf.Amount,
			Groupage: mf.Groupage,
		})
	}
	return rows
}

func (h *Handler) getManifestByIDParam(w http.ResponseWriter, req *http.Request) (*Manifest, error) {
	manifestID, err := utils.ReadIDParam(req)
	if err != nil {
		h.Logger.Println("Error reading manifest ID param:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	if !manifestID.IsUUID {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid manifest ID"})
		return nil, errors.New("invalid manifest ID")
	}

	existing, err := h.Repo.GetManifestByID(manifestID.UUIDValue)
	if err != nil {
		h.Logger.Println("Error getting manifest by ID:", err)
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusNotFound, utils.Envelope{"error": "manifest does not exist"})
			return nil, nil
		}
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return nil, err
	}

	return existing, nil
}

func (h *Handler) resolveOrCreateParty(ctx context.Context, extracted ExtractedParty, isShipper bool, isConsignee bool) (*party.Party, error) {
	if extracted.Contact != nil && *extracted.Contact != "" {
		existing, err := h.PartyRepo.GetPartyByPhone(*extracted.Contact)

		if err == nil && existing != nil {
			if isShipper {
				existing.IsShipper = true
			}
			if isConsignee {
				existing.IsConsignee = true
			}
			if extracted.Name != "" {
				existing.Name = extracted.Name
			}

			updated, updateErr := h.PartyRepo.UpdateParty(ctx, existing)
			if updateErr != nil {
				return nil, fmt.Errorf("error updating existing party: %w", updateErr)
			}
			return updated, nil
		}

		if err != nil && !errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("lookup party by phone %q: %w", *extracted.Contact, err)
		}
	}

	newParty, err := party.NewParty(
		extracted.Name,
		*extracted.Contact,
		isShipper,
		isConsignee,
	)
	if err != nil {
		h.Logger.Println("Error creating new party:", err)
		return nil, fmt.Errorf("error creating new party: %w", err)
	}

	created, err := h.PartyRepo.CreateParty(ctx, newParty)
	if err != nil {
		h.Logger.Println("Error creating new party:", err)
		return nil, fmt.Errorf("error creating new party: %w", err)
	}

	return created, nil
}

func (h *Handler) resolveOrCreateDestPort(ctx context.Context, extracted ExtractedPort) (*dest_port.DestPort, error) {
	// 1. SAFELY extract pointers to prevent panics
	city := ""
	if extracted.City != nil {
		city = *extracted.City
	}

	country := ""
	if extracted.Country != nil {
		country = *extracted.Country
	}

	// 2. Only lookup if we have actual data
	if city != "" && country != "" {
		existing, err := h.DestPortRepo.GetDestPortByCityCountry(city, country)

		if err == nil && existing != nil {
			return existing, nil
		}

		if err != nil && !errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("lookup port by city %q: %w", city, err)
		}
	}

	// 3. Pass the safe strings (no pointers!)
	newDestPort, err := dest_port.NewDestPort(
		city,
		country,
	)
	if err != nil {
		h.Logger.Println("Error creating new destination port:", err)
		return nil, fmt.Errorf("error creating new destination port: %w", err)
	}

	created, err := h.DestPortRepo.CreateDestPort(ctx, newDestPort)
	if err != nil {
		h.Logger.Println("Error creating new destination port:", err)
		return nil, fmt.Errorf("error creating new destination port: %w", err)
	}

	return created, nil
}
