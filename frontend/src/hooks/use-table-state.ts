import type { AnyRoute } from "@tanstack/react-router";
import { type BooleanOrNull, useFilters } from "@/hooks/use-filters.ts";
import { useMemo } from "react";
import type { SortDirection } from "@tanstack/react-table";

export const DEFAULT_PAGE = 1
export const DEFAULT_SIZE = 10;

export function useTableState<T extends AnyRoute>(route: T) {
	const { filters, setFilters } = useFilters(route)

	const state = useMemo(() => {
		const sortString = (filters?.sort as string ?? "");
		const [sortBy, sortDirection] = sortString.split(",", 2);
		const rawGroupage = filters?.groupage;
		let groupage: BooleanOrNull = null;

		if (rawGroupage === true || rawGroupage === false) {
			groupage = rawGroupage;
		} else if (rawGroupage === "true") {
			groupage = true;
		} else if (rawGroupage === "false") {
			groupage = false;
		}

		return {
			page: Number(filters?.page) || DEFAULT_PAGE,
			size: Number(filters?.size) || DEFAULT_SIZE,
			sort: (sortBy ? [{ id: sortBy, desc: sortDirection === "desc" }] : []),
			q: (filters?.q as string) || "",
			created_at: (filters?.created_at as string) || "",

			date: (filters?.date as string) || null,
			groupage,

			manifest_id: filters?.manifest_id as string[] || [],
			shipper_id: filters?.shipper_id as string[] || [],
			consignee_id: filters?.consignee_id as string[] || [],
			delivery_status: filters?.delivery_status as string[] || [],
			messaging_status: filters?.messaging_status as string[] || [],
		}
	}, [filters])

	async function setPage(page: number) {
		await setFilters({ page })
	}

	async function setSize(size: number) {
		await setFilters({ size, page: 1 })
	}

	async function setSort(id: string, direction: SortDirection) {
		if (!id) {
			await setFilters({ sort: undefined, page: 1 } as any)
		} else {
			await setFilters({ sort: `${id},${direction}`, page: 1 } as any)
		}
	}

	async function setSearch(q: string) {
		await setFilters({ q, page: 1 } as any)
	}

	async function setCreatedAt(from: string | null, to: string | null) {
		if (!from && !to) {
			await setFilters({ created_at: undefined, page: 1 } as any)
			return;
		}
		const value = `${from || ""},${to || ""}`;
		await setFilters({ created_at: value, page: 1 } as any)
	}

	async function setDate(date: string | null) {
		if (!date) {
			await setFilters({ date: undefined, page: 1 } as any)
			return;
		}
		await setFilters({ date, page: 1 } as any)
	}

	async function setGroupage(groupage: BooleanOrNull) {
		if (groupage === null) {
			await setFilters({ groupage: undefined, page: 1 } as any)
			return;
		}
		await setFilters({ groupage, page: 1 } as any)
	}

	return {
		state,
		setPage,
		setSize,
		setSort,
		setSearch,
		setCreatedAt,
		setDate,
		setGroupage,
	}
}