package database

import (
	"context"
	"database/sql"
)

func QueryRows[T any](db *sql.DB, query string, scan func(rows *sql.Rows) (T, error), args ...any) ([]T, error) {
	rows, err := db.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	results := make([]T, 0)
	for rows.Next() {
		item, err := scan(rows)
		if err != nil {
			return nil, err
		}
		results = append(results, item)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return results, nil
}

func QueryRow[T any](db *sql.DB, query string, scan func(row *sql.Row) (T, error), args ...any) (T, error) {
	row := db.QueryRow(query, args...)
	return scan(row)
}

func WithTransaction(db *sql.DB, fn func(*sql.Tx) error) error {
	return WithTransactionContext(context.Background(), db, fn)
}

func WithTransactionContext(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if err := ApplyAuditContext(ctx, tx); err != nil {
		return err
	}

	if err := fn(tx); err != nil {
		return err
	}

	return tx.Commit()
}

func ExecWithRowsAffected(db *sql.DB, query string, args ...any) error {
	return ExecWithRowsAffectedContext(context.Background(), db, query, args...)
}

func ExecWithRowsAffectedContext(ctx context.Context, db *sql.DB, query string, args ...any) error {
	return WithTransactionContext(
		ctx,
		db,
		func(tx *sql.Tx) error {
			result, err := tx.ExecContext(ctx, query, args...)
			if err != nil {
				return err
			}

			rowsAffected, err := result.RowsAffected()
			if err != nil {
				return err
			}
			if rowsAffected == 0 {
				return sql.ErrNoRows
			}

			return nil
		},
	)
}

func CountQuery(db *sql.DB, query string, args ...any) (int, error) {
	var total int
	if err := db.QueryRow(query, args...).Scan(&total); err != nil {
		return 0, err
	}
	return total, nil
}
