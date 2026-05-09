package manifest

import (
	"database/sql"
	"errors"
	"fmt"

	"github.com/douglaswangome/choice_shipping/backend/internal/domains/dest_port"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/goods_description"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/manifest_item"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/party"
)

type Service struct {
	DB                   *sql.DB
	Repo                 Repository
	PartyRepo            party.Repository
	DestPortRepo         dest_port.Repository
	ManifestItemRepo     manifest_item.Repository
	GoodsDescriptionRepo goods_description.Repository
}

func NewManifestService(
	db *sql.DB,
	repo Repository,
	partyRepo party.Repository,
	destPortRepo dest_port.Repository,
	manifestItemRepo manifest_item.Repository,
	goodsDescriptionRepo goods_description.Repository,
) *Service {
	return &Service{
		DB:                   db,
		Repo:                 repo,
		PartyRepo:            partyRepo,
		DestPortRepo:         destPortRepo,
		ManifestItemRepo:     manifestItemRepo,
		GoodsDescriptionRepo: goodsDescriptionRepo,
	}
}

func (s *Service) CreateManifest(req CreateManifestRequest) (*Manifest, error) {
	tx, err := s.DB.Begin()
	if err != nil {
		return nil, fmt.Errorf("beginning transaction: %w", err)
	}
	defer tx.Rollback()

	// 1. Create manifest
	m, err := NewManifest(
		req.Header.Name,
		req.Header.Groupage,
		req.Header.Remarks,
		req.Header.Date,
		req.Header.CBM,
		req.Header.Weight,
		req.Header.Amount,
	)
	if err != nil {
		return nil, err
	}

	createdManifest, err := s.Repo.CreateManifestTx(tx, m)
	if err != nil {
		return nil, fmt.Errorf("creating manifest: %w", err)
	}

	// 2. Process each item
	for _, item := range req.Items {
		shipper, err := s.resolveOrCreatePartyTx(tx, item.Shipper, true, false)
		if err != nil {
			return nil, fmt.Errorf("resolving shipper %q: %w", item.Shipper.Name, err)
		}

		consignee, err := s.resolveOrCreatePartyTx(tx, item.Consignee, false, true)
		if err != nil {
			return nil, fmt.Errorf("resolving consignee %q: %w", item.Consignee.Name, err)
		}

		destPort, err := s.resolveOrCreateDestPortTx(tx, item.DestinationPort)
		if err != nil {
			return nil, fmt.Errorf("resolving dest port: %w", err)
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
			return nil, fmt.Errorf("building manifest item: %w", err)
		}

		createdItem, err := s.ManifestItemRepo.CreateManifestItemTx(tx, manifestItem)
		if err != nil {
			return nil, fmt.Errorf("creating manifest item: %w", err)
		}

		for _, gd := range item.Goods {
			goods, err := goods_description.NewGoodsDescription(
				createdItem.ID,
				gd.Name,
				gd.Quantity,
				gd.UnitOfMeasure,
			)
			if err != nil {
				return nil, fmt.Errorf("building goods description %q: %w", gd.Name, err)
			}

			if _, err = s.GoodsDescriptionRepo.CreateGoodsDescriptionTx(tx, goods); err != nil {
				return nil, fmt.Errorf("creating goods description %q: %w", gd.Name, err)
			}
		}
	}

	if err = tx.Commit(); err != nil {
		return nil, fmt.Errorf("committing transaction: %w", err)
	}

	return createdManifest, nil
}

func (s *Service) resolveOrCreatePartyTx(tx *sql.Tx, extracted ExtractedParty, isShipper bool, isConsignee bool) (*party.Party, error) {
	if extracted.Contact != nil && *extracted.Contact != "" {
		existing, err := s.PartyRepo.GetPartyByPhoneTx(tx, *extracted.Contact)
		if err != nil && !errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("looking up party by phone %q: %w", *extracted.Contact, err)
		}

		if existing != nil {
			needsUpdate := (isShipper && !existing.IsShipper) || (isConsignee && !existing.IsConsignee)
			if needsUpdate {
				existing.IsShipper = existing.IsShipper || isShipper
				existing.IsConsignee = existing.IsConsignee || isConsignee
				updated, err := s.PartyRepo.UpdatePartyTx(tx, existing)
				if err != nil {
					return nil, fmt.Errorf("updating party roles for %q: %w", existing.Name, err)
				}
				return updated, nil
			}
			return existing, nil
		}
	}

	newParty, err := party.NewParty(extracted.Name, *extracted.Contact, isShipper, isConsignee)
	if err != nil {
		return nil, err
	}

	return s.PartyRepo.CreatePartyTx(tx, newParty)
}

func (s *Service) resolveOrCreateDestPortTx(tx *sql.Tx, extracted ExtractedPort) (*dest_port.DestPort, error) {
	if extracted.City != nil && extracted.Country != nil {
		existing, err := s.DestPortRepo.GetDestPortByCityAndCountryTx(tx, *extracted.City, *extracted.Country)
		if err == nil && existing != nil {
			return existing, nil
		}
		if err != nil && !errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("looking up dest port: %w", err)
		}
	}

	newPort, err := dest_port.NewDestPort(*extracted.City, *extracted.Country)
	if err != nil {
		return nil, err
	}

	return s.DestPortRepo.CreateDestPortTx(tx, newPort)
}
