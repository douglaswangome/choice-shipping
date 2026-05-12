-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS audit_logs (
	id bigserial PRIMARY KEY,
	table_name text NOT NULL,
	action text NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
	old_data jsonb,
	new_data jsonb,
	actor_id text,
	actor_type text,
	actor_ip text,
	user_agent text,
	occurred_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_table_name ON audit_logs (table_name);
CREATE INDEX idx_audit_logs_action ON audit_logs (action);
CREATE INDEX idx_audit_logs_occurred_at ON audit_logs (occurred_at);

CREATE OR REPLACE FUNCTION audit_log_change()
RETURNS trigger AS $$
DECLARE
	v_actor_id text := NULLIF(current_setting('app.actor_id', true), '');
	v_actor_type text := NULLIF(current_setting('app.actor_type', true), '');
	v_actor_ip text := NULLIF(current_setting('app.actor_ip', true), '');
	v_user_agent text := NULLIF(current_setting('app.user_agent', true), '');
BEGIN
	IF TG_OP = 'INSERT' THEN
		INSERT INTO audit_logs (
			table_name,
			action,
			old_data,
			new_data,
			actor_id,
			actor_type,
			actor_ip,
			user_agent
		) VALUES (
			TG_TABLE_NAME,
			TG_OP,
			NULL,
			to_jsonb(NEW),
			v_actor_id,
			v_actor_type,
			v_actor_ip,
			v_user_agent
		);
		RETURN NEW;
	ELSIF TG_OP = 'UPDATE' THEN
		INSERT INTO audit_logs (
			table_name,
			action,
			old_data,
			new_data,
			actor_id,
			actor_type,
			actor_ip,
			user_agent
		) VALUES (
			TG_TABLE_NAME,
			TG_OP,
			to_jsonb(OLD),
			to_jsonb(NEW),
			v_actor_id,
			v_actor_type,
			v_actor_ip,
			v_user_agent
		);
		RETURN NEW;
	ELSIF TG_OP = 'DELETE' THEN
		INSERT INTO audit_logs (
			table_name,
			action,
			old_data,
			new_data,
			actor_id,
			actor_type,
			actor_ip,
			user_agent
		) VALUES (
			TG_TABLE_NAME,
			TG_OP,
			to_jsonb(OLD),
			NULL,
			v_actor_id,
			v_actor_type,
			v_actor_ip,
			v_user_agent
		);
		RETURN OLD;
	END IF;

	RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
	rec record;
BEGIN
	FOR rec IN
		SELECT tablename
		FROM pg_tables
		WHERE schemaname = 'public'
			AND tablename NOT IN ('audit_logs', 'goose_db_version')
	LOOP
		EXECUTE format('DROP TRIGGER IF EXISTS audit_%I ON %I;', rec.tablename, rec.tablename);
		EXECUTE format(
			'CREATE TRIGGER audit_%I AFTER INSERT OR UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION audit_log_change();',
			rec.tablename,
			rec.tablename
		);
	END LOOP;
END $$;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DO $$
DECLARE
	rec record;
BEGIN
	FOR rec IN
		SELECT tablename
		FROM pg_tables
		WHERE schemaname = 'public'
			AND tablename <> 'audit_logs'
	LOOP
		EXECUTE format('DROP TRIGGER IF EXISTS audit_%I ON %I;', rec.tablename, rec.tablename);
	END LOOP;
END $$;

DROP FUNCTION IF EXISTS audit_log_change();
DROP TABLE IF EXISTS audit_logs;
-- +goose StatementEnd

