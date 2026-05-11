-- +goose Up
-- +goose StatementBegin
CREATE SEQUENCE IF NOT EXISTS delivery_note_seq;

CREATE TABLE IF NOT EXISTS delivery_notes (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	manifest_item_id uuid NOT NULL REFERENCES manifest_items(id) ON DELETE RESTRICT,
	name VARCHAR(20) NOT NULL UNIQUE DEFAULT (TO_CHAR(NOW(), 'YYYY-MM-DD') || ':' || LPAD(nextval('delivery_note_seq')::TEXT, 4, '0')),
	collected_by_id uuid REFERENCES parties(id) ON DELETE RESTRICT,
	delivered_by_id uuid REFERENCES staff(id) ON DELETE RESTRICT,
	received_by VARCHAR(255),
	delivered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	notes TEXT,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);

CREATE TABLE IF NOT EXISTS delivery_note_items (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	delivery_note_id uuid NOT NULL REFERENCES delivery_notes(id) ON DELETE CASCADE,
	goods_description_id uuid NOT NULL REFERENCES goods_descriptions(id) ON DELETE RESTRICT,
	quantity_delivered INTEGER NOT NULL CHECK (quantity_delivered > 0),
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);

CREATE INDEX idx_delivery_notes_manifest_item_id ON delivery_notes (manifest_item_id);
CREATE INDEX idx_delivery_notes_collected_by_id ON delivery_notes (collected_by_id);
CREATE INDEX idx_delivery_notes_delivered_by_id ON delivery_notes (delivered_by_id);
CREATE INDEX idx_delivery_note_items_delivery_note_id ON delivery_note_items (delivery_note_id);
CREATE INDEX idx_delivery_note_items_goods_description_id ON delivery_note_items (goods_description_id);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS delivery_note_items;
DROP TABLE IF EXISTS delivery_notes;
DROP SEQUENCE IF EXISTS delivery_note_seq;
-- +goose StatementEnd