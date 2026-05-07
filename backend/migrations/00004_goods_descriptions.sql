-- +goose Up
-- +goose StatementBegin
CREATE TABLE goods_descriptions (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	manifest_item_id uuid NOT NULL REFERENCES manifest_items(id) ON DELETE CASCADE, -- Delete descriptions if item is deleted
	name VARCHAR(100) NOT NULL, -- Name of the good
	quantity INTEGER NOT NULL, -- Quantity of the good
	unit_of_measure_code VARCHAR(4) NOT NULL, -- Unit of measure code
	delivered_quantity INTEGER NOT NULL DEFAULT 0, -- Quantity delivered so far
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_goods_description_manifest_item_id ON goods_descriptions (manifest_item_id);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS goods_descriptions;
-- +goose StatementEnd