export function returnParams(filters: Record<string, any> = {}) {
	return {
		page: filters.page,
		size: filters.size,
		...(filters.sort ? { sort: filters.sort } : {}),
		...(filters.q ? { q: filters.q } : {}),
		...(filters.created_at ? { created_at: filters.created_at } : {}),
	}
}