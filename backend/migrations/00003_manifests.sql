-- +goose Up
-- +goose StatementBegin
CREATE TYPE delivery_status AS ENUM ('pending', 'partial', 'delivered', 'collected');
CREATE TYPE message_status AS ENUM ('pending', 'sent', 'failed');

CREATE TABLE IF NOT EXISTS manifests (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	name VARCHAR(10) NOT NULL UNIQUE, -- Unique manifest name or number
	groupage BOOLEAN NOT NULL DEFAULT TRUE,
	remarks TEXT,
	date DATE NOT NULL, -- Date of the manifest YYYY-MM-DD
	cbm NUMERIC(10, 4) NOT NULL, -- Total cubic meters for the manifest
	weight NUMERIC(10, 2) NOT NULL, -- Total weight in kilograms
	amount NUMERIC(12, 2) NOT NULL, -- Total amount in Ksh
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS manifest_items (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	manifest_id uuid NOT NULL REFERENCES manifests(id) ON DELETE CASCADE, -- Delete items if manifest is deleted
	hbl VARCHAR(20) NOT NULL UNIQUE, -- House Bill of Lading number
	marks TEXT NOT NULL, -- Marks and numbers
	shipping_orders TEXT[], -- Array of shipping orders associated with this item
	force_shipper BOOLEAN DEFAULT TRUE CHECK (force_shipper = TRUE), -- Whether to force shipper selection
	shipper_id uuid NOT NULL REFERENCES parties(id) ON DELETE RESTRICT, -- Shipper party ID (Restrict deletion if referenced)
	quantity NUMERIC(10, 2) NOT NULL, -- Quantity of the items
	cbm NUMERIC(10, 4) NOT NULL, -- Cubic meters
	weight NUMERIC(10, 2) NOT NULL, -- Weight in kilograms
	force_consignee BOOLEAN DEFAULT TRUE CHECK (force_consignee = TRUE), -- Whether to force consignee selection
	consignee_id uuid NOT NULL REFERENCES parties(id) ON DELETE RESTRICT, -- Consignee party ID (Restrict deletion if referenced)
	dest_port_id uuid NOT NULL REFERENCES dest_ports(id), -- Destination port ID
	amount NUMERIC(12, 2) NOT NULL, -- Amount in Ksh
	deposit NUMERIC(12, 2) NOT NULL, -- Deposit amount in Ksh
	need_delivery BOOLEAN NOT NULL DEFAULT FALSE, -- Whether delivery is needed
	remarks TEXT, -- Additional remarks
	delivery_status delivery_status NOT NULL DEFAULT 'pending', -- Delivery status
	message_status message_status NOT NULL DEFAULT 'pending', -- Message status for notifications
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_manifest_items_manifest_id ON manifest_items (manifest_id);
CREATE INDEX idx_manifest_items_hbl ON manifest_items (hbl);
CREATE INDEX idx_manifest_items_shipper_id ON manifest_items (shipper_id);
CREATE INDEX idx_manifest_items_consignee_id ON manifest_items (consignee_id);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS manifest_items;
DROP TABLE IF EXISTS manifests;
-- +goose StatementEnd