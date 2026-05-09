-- +goose Up
-- +goose StatementBegin

-- Roles table — no hardcoded roles, fully dynamic
CREATE TABLE IF NOT EXISTS roles (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	name VARCHAR(50) NOT NULL UNIQUE,
	description TEXT,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Permissions — one row per table per action
CREATE TABLE IF NOT EXISTS permissions (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	table_name VARCHAR(30) NOT NULL,
	action VARCHAR(20) NOT NULL CHECK (action IN ('create', 'read', 'update', 'delete', 'export')),
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	UNIQUE (table_name, action)
);

-- Role <-> Permission mapping
CREATE TABLE IF NOT EXISTS role_permissions (
	role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
	permission_id uuid NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
	PRIMARY KEY (role_id, permission_id)
);

-- Staff table
CREATE TABLE IF NOT EXISTS staff (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	name VARCHAR(100) NOT NULL,
	phone VARCHAR(20)  NOT NULL UNIQUE,
	is_deleted BOOLEAN NOT NULL DEFAULT FALSE, -- soft delete flag
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_staff_phone ON staff (phone);

-- Auth table
CREATE TABLE IF NOT EXISTS auth (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	staff_id uuid NOT NULL UNIQUE REFERENCES staff(id) ON DELETE CASCADE,
	role_id uuid NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
	username VARCHAR(50)  NOT NULL UNIQUE,
	password TEXT NOT NULL, -- bcrypt hash
	is_active BOOLEAN NOT NULL DEFAULT TRUE,
	must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
	last_login_at TIMESTAMPTZ,
	last_login_ip VARCHAR(45), -- supports IPv4 and IPv6
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);

CREATE INDEX idx_auth_username ON auth (username);
CREATE INDEX idx_auth_staff_id ON auth (staff_id);
CREATE INDEX idx_auth_role_id ON auth (role_id);

-- Access tokens — issued on login
CREATE TABLE IF NOT EXISTS auth_tokens (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	auth_id uuid NOT NULL REFERENCES auth(id) ON DELETE CASCADE,
	token_hash TEXT NOT NULL UNIQUE, -- SHA-256 hash of the token, never store raw
	token_type VARCHAR(20) NOT NULL DEFAULT 'access' CHECK (token_type IN ('access', 'refresh')),
	ip_address VARCHAR(45),
	user_agent TEXT,
	expires_at TIMESTAMPTZ NOT NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);

CREATE INDEX idx_auth_tokens_auth_id ON auth_tokens (auth_id);
CREATE INDEX idx_auth_tokens_token_hash ON auth_tokens (token_hash);
CREATE INDEX idx_auth_tokens_expires_at ON auth_tokens (expires_at);

-- Blacklisted tokens — invalidated before expiry (logout, password change, etc.)
CREATE TABLE IF NOT EXISTS blacklisted_tokens (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	token_hash  TEXT NOT NULL UNIQUE,
	auth_id uuid REFERENCES auth(id) ON DELETE SET NULL, -- keep the record even if auth is deleted
	reason VARCHAR(50) NOT NULL DEFAULT 'logout' CHECK (reason IN ('logout', 'password_change', 'revoked', 'suspicious')),
	blacklisted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	expires_at TIMESTAMPTZ NOT NULL -- keep until natural expiry then clean up
	);

CREATE INDEX idx_blacklisted_tokens_token_hash ON blacklisted_tokens (token_hash);
CREATE INDEX idx_blacklisted_tokens_expires_at ON blacklisted_tokens (expires_at);

-- Login history — full audit trail
CREATE TABLE IF NOT EXISTS login_history (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	auth_id uuid NOT NULL REFERENCES auth(id) ON DELETE CASCADE,
	ip_address VARCHAR(45),
	user_agent TEXT,
	success BOOLEAN NOT NULL,
	failure_reason VARCHAR(100), -- null on success
	logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);

CREATE INDEX idx_login_history_auth_id ON login_history (auth_id);
CREATE INDEX idx_login_history_logged_at ON login_history (logged_at);

-- Password reset codes — short-lived, one-time use codes for password recovery
CREATE TABLE IF NOT EXISTS staff_password_reset_codes (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	auth_id uuid NOT NULL REFERENCES auth(id) ON DELETE CASCADE,
	code_hash TEXT NOT NULL, -- SHA-256 hash of the 6-digit code
	expires_at TIMESTAMPTZ NOT NULL, -- short TTL e.g. 10 minutes
	used_at TIMESTAMPTZ, -- null until redeemed
	verified_at TIMESTAMPTZ, -- null until verified (can be separate from used_at to allow verification without immediate use)
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);

CREATE INDEX idx_reset_codes_auth_id ON staff_password_reset_codes (auth_id);
CREATE INDEX idx_reset_codes_expires_at ON staff_password_reset_codes (expires_at);

-- Seed permissions for every existing table
INSERT INTO permissions (table_name, action)
VALUES
	('parties', 'create'),
	('parties', 'read'),
	('parties', 'update'),
	('parties', 'delete'),
	('parties', 'export'),
  ('dest_ports', 'create'),
  ('dest_ports', 'read'),
  ('dest_ports', 'update'),
  ('dest_ports', 'delete'),
  ('dest_ports', 'export'),
  ('manifests', 'create'),
  ('manifests', 'read'),
  ('manifests', 'update'),
  ('manifests', 'delete'),
  ('manifests', 'export'),
  ('manifest_items', 'create'),
  ('manifest_items', 'read'),
  ('manifest_items', 'update'),
  ('manifest_items', 'delete'),
  ('manifest_items', 'export'),
  ('goods_descriptions', 'create'),
	('goods_descriptions', 'read'),
	('goods_descriptions', 'update'),
	('goods_descriptions', 'delete'),
	('goods_descriptions', 'export'),
	('delivery_notes', 'create'),
	('delivery_notes', 'read'),
	('delivery_notes', 'update'),
	('delivery_notes', 'delete'),
	('delivery_notes', 'export'),
	('delivery_note_items', 'create'),
	('delivery_note_items', 'read'),
	('delivery_note_items', 'update'),
	('delivery_note_items', 'delete'),
	('delivery_note_items', 'export'),
	('staff', 'create'),
	('staff', 'read'),
	('staff', 'update'),
	('staff', 'delete'),
	('staff', 'export'),
	('auth', 'read'),
	('auth', 'update'),
	('roles', 'create'),
  ('roles', 'read'),
  ('roles', 'update'),
  ('roles', 'delete'),
  ('permissions', 'read'),
  ('role_permissions', 'create'),
  ('role_permissions', 'read'),
  ('role_permissions', 'delete'),
  ('login_history', 'read'),
  ('auth_tokens', 'read'),
  ('blacklisted_tokens', 'read');

-- ── Seed initial admin role with all permissions ───────────────────────────────
INSERT INTO roles (id, name, description)
VALUES ('00000000-0000-0000-0000-000000000001', 'Super Admin', 'Full access to everything');

INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000001', id FROM permissions;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS blacklisted_tokens;
DROP TABLE IF EXISTS auth_tokens;
DROP TABLE IF EXISTS login_history;
DROP TABLE IF EXISTS auth;
DROP TABLE IF EXISTS role_permissions;
DROP TABLE IF EXISTS permissions;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS staff;
-- +goose StatementEnd