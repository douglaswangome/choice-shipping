import type { SortDirection } from "@tanstack/react-table";

export type PaginatedResponse<T> = {
	content: T[],
	page: number,
	size: number,
	total: {
		pages: number,
		items: number
	}
}

export function emptyPaginatedResponse<T>(): PaginatedResponse<T> {
	return {
		content: [],
		page: 1,
		size: 10,
		total: {
			pages: 0,
			items: 0,
		},
	}
}

export type PaginationParams = {
	page: number;
	size: number;
}
export type SortParams = {
	by: string;
	direction: SortDirection;
}
export type Filters<T> = Partial<T & PaginationParams & {
	sort: string;
	q: string;
	created_at: string;
}>;