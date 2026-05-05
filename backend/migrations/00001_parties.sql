-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS parties (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	name VARCHAR(100) NOT NULL,
	phone VARCHAR(20) NOT NULL UNIQUE,
	is_shipper BOOLEAN NOT NULL DEFAULT FALSE,
	is_consignee BOOLEAN NOT NULL DEFAULT FALSE,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_parties_phone ON parties (phone);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS parties;
-- +goose StatementEnd