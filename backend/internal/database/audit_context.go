package database

import (
	"context"
	"database/sql"
)

type auditContextKey struct{}

type AuditContext struct {
	ActorID   string
	ActorType string
	ActorIP   string
	UserAgent string
}

func WithAuditContext(ctx context.Context, audit AuditContext) context.Context {
	return context.WithValue(ctx, auditContextKey{}, audit)
}

func AuditContextFromContext(ctx context.Context) (AuditContext, bool) {
	if ctx == nil {
		return AuditContext{}, false
	}
	audit, ok := ctx.Value(auditContextKey{}).(AuditContext)
	return audit, ok
}

func ApplyAuditContext(ctx context.Context, tx *sql.Tx) error {
	audit, ok := AuditContextFromContext(ctx)
	if !ok {
		return nil
	}

	if audit.ActorID != "" {
		if _, err := tx.ExecContext(ctx, "SELECT set_config('app.actor_id', $1, true)", audit.ActorID); err != nil {
			return err
		}
	}
	if audit.ActorType != "" {
		if _, err := tx.ExecContext(ctx, "SELECT set_config('app.actor_type', $1, true)", audit.ActorType); err != nil {
			return err
		}
	}
	if audit.ActorIP != "" {
		if _, err := tx.ExecContext(ctx, "SELECT set_config('app.actor_ip', $1, true)", audit.ActorIP); err != nil {
			return err
		}
	}
	if audit.UserAgent != "" {
		if _, err := tx.ExecContext(ctx, "SELECT set_config('app.user_agent', $1, true)", audit.UserAgent); err != nil {
			return err
		}
	}

	return nil
}
