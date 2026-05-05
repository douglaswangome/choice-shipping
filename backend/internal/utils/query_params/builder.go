package query_params

import "fmt"

type QueryBuilder struct {
	Table      string
	Select     string
	Where      string
	Args       []any
	SortClause string
	Page       int
	Size       int
	NextIndex  int
}

func NewQueryBuilder(
	table,
	selectCols string,
	query QueryParams,
	allowed map[string]bool,
	defaultSort string,
	softDelete bool,
	searchCols ...string,
) *QueryBuilder {
	searchCond, searchArgs, nextIndex := BuildSearchCondition(query.Search.Q, 1, searchCols...)
	filterCond, filterArgs, nextIndex := BuildFilterConditions(nextIndex, FilterParamsFromMap(query.Filters)...)

	allArgs := append(searchArgs, filterArgs...)
	where := fmt.Sprintf("%s AND %s", searchCond, filterCond)
	if softDelete {
		where = fmt.Sprintf("%s AND deleted_at IS NULL", where)
	}

	sortClause := BuildSortClause(query.Sort.By, query.Sort.Direction, defaultSort, allowed)

	return &QueryBuilder{
		Table:      table,
		Select:     selectCols,
		Where:      where,
		Args:       allArgs,
		SortClause: sortClause,
		Page:       query.Pagination.Page,
		Size:       query.Pagination.Size,
		NextIndex:  nextIndex,
	}
}

func (b *QueryBuilder) CountQuery() string {
	return fmt.Sprintf(`SELECT COUNT(*) FROM %s WHERE %s`, b.Table, b.Where)
}

func (b *QueryBuilder) DataQuery() string {
	return fmt.Sprintf(`
        SELECT %s
        FROM %s
        WHERE %s
        ORDER BY %s
        LIMIT $%d OFFSET $%d;
    `, b.Select, b.Table, b.Where, b.SortClause, b.NextIndex, b.NextIndex+1)
}

func (b *QueryBuilder) DataArgs() []any {
	return append(b.Args, b.Size, (b.Page-1)*b.Size)
}
