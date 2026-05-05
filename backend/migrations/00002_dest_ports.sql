-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS dest_ports (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	city VARCHAR(56) NOT NULL,
	country VARCHAR(56) NOT NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS dest_ports;
-- +goose StatementEnd