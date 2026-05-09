import type { AnyRoute } from "@tanstack/react-router";
import { type BooleanOrNull, useFilters } from "@/hooks/use-filters.ts";
import { useMemo } from "react";
import type { SortDirection } from "@tanstack/react-table";

export const DEFAULT_PAGE = 1;
export const DEFAULT_SIZE = 10;

function parseBool(val: any): BooleanOrNull {
	if (val === true || val === "true") return true;
	if (val === false || val === "false") return false;
	return null;
}

function formatMultiValue(val: string | string[] | undefined) {
	if (Array.isArray(val)) return val.length > 0 ? val.join(",") : undefined;
	return val || undefined;
}

export function useTableState<T extends AnyRoute>(route: T) {
	const { filters, setFilters } = useFilters(route);

	const state = useMemo(function () {
		const sortString = (filters?.sort as string) ?? "";
		const [sortBy, sortDirection] = sortString.split(",", 2);

		return {
			page: Number(filters?.page) || DEFAULT_PAGE,
			size: Number(filters?.size) || DEFAULT_SIZE,
			sort: sortBy ? [{ id: sortBy, desc: sortDirection === "desc" }] : [],
			q: (filters?.q as string) || "",

			created_at: (filters?.created_at as string) || "",

			date: (filters?.date as string) || null,
			groupage: parseBool(filters?.groupage),

			manifest_id: (filters?.manifest_id as string) || "",
			shipper_id: (filters?.shipper_id as string) || "",
			consignee_id: (filters?.consignee_id as string) || "",
			delivery_status: (filters?.delivery_status as string) || "",
			message_status: (filters?.message_status as string) || "",
			manifest_item_id: (filters?.manifest_item_id as string) || "",

			is_shipper: parseBool(filters?.is_shipper),
			is_consignee: parseBool(filters?.is_consignee),
			is_deleted: parseBool(filters?.is_deleted),
		};
	}, [filters]);

	// --- Filter Actions ---

	function setPage(page: number) {
		return setFilters({ page });
	}

	function setSize(size: number) {
		return setFilters({ size, page: 1 });
	}

	function setSort(id: string, direction: SortDirection) {
		return setFilters({ sort: id ? `${id},${direction}` : undefined, page: 1 } as any);
	}

	function setSearch(q: string) {
		return setFilters({ q, page: 1 } as any);
	}

	async function setCreatedAt(from: string | null, to: string | null) {
		if (!from && !to) {
			await setFilters({ created_at: undefined, page: 1 } as any);
			return;
		}
		const value = `${from || ""},${to || ""}`;
		await setFilters({ created_at: value, page: 1 } as any);
	}

	function setDate(date: string | null) {
		return setFilters({ date: date || undefined, page: 1 } as any);
	}

	function setGroupage(val: BooleanOrNull) {
		return setFilters({ groupage: val ?? undefined, page: 1 } as any);
	}

	function setManifestID(val: string[]) {
		return setFilters({ manifest_id: formatMultiValue(val), page: 1 } as any);
	}

	function setShipperID(val: string[]) {
		return setFilters({ shipper_id: formatMultiValue(val), page: 1 } as any);
	}

	function setConsigneeID(val: string[]) {
		return setFilters({ consignee_id: formatMultiValue(val), page: 1 } as any);
	}

	function setDeliveryStatus(val: string[]) {
		return setFilters({ delivery_status: formatMultiValue(val), page: 1 } as any);
	}

	function setMessageStatus(val: string[]) {
		return setFilters({ message_status: formatMultiValue(val), page: 1 } as any);
	}

	function setManifestItemID(val: string[]) {
		return setFilters({ manifest_item_id: formatMultiValue(val), page: 1 } as any);
	}

	function setIsShipper(val: BooleanOrNull) {
		return setFilters({ is_shipper: val ?? undefined, page: 1 } as any);
	}

	function setIsConsignee(val: BooleanOrNull) {
		return setFilters({ is_consignee: val ?? undefined, page: 1 } as any);
	}

	function setIsDeleted(val: BooleanOrNull) {
		return setFilters({ is_deleted: val ?? undefined, page: 1 } as any);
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
		setManifestID,
		setShipperID,
		setConsigneeID,
		setDeliveryStatus,
		setMessageStatus,
		setManifestItemID,
		setIsShipper,
		setIsConsignee,
		setIsDeleted,
	};
}
