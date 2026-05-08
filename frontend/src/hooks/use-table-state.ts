import type { AnyRoute } from "@tanstack/react-router";
import { type BooleanOrNull, useFilters } from "@/hooks/use-filters.ts";
import { useMemo } from "react";
import type { SortDirection } from "@tanstack/react-table";

export const DEFAULT_PAGE = 1;
export const DEFAULT_SIZE = 10;

export function useTableState<T extends AnyRoute>(route: T) {
  const { filters, setFilters } = useFilters(route);

  const state = useMemo(() => {
    const sortString = (filters?.sort as string) ?? "";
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

    const rawIsShipper = filters?.is_shipper;
    let is_shipper: BooleanOrNull = null;

    if (rawIsShipper === true || rawIsShipper === false) {
      is_shipper = rawIsShipper;
    } else if (rawIsShipper === "true") {
      is_shipper = true;
    } else if (rawIsShipper === "false") {
      is_shipper = false;
    }

    const rawIsConsignee = filters?.is_consignee;
    let is_consignee: BooleanOrNull = null;

    if (rawIsConsignee === true || rawIsConsignee === false) {
      is_consignee = rawIsConsignee;
    } else if (rawIsConsignee === "true") {
      is_consignee = true;
    } else if (rawIsConsignee === "false") {
      is_consignee = false;
    }

    const rawIsDeleted = filters?.is_deleted;
    let is_deleted: BooleanOrNull = null;

    if (rawIsDeleted === true || rawIsDeleted === false) {
      is_deleted = rawIsDeleted;
    } else if (rawIsDeleted === "true") {
      is_deleted = true;
    } else if (rawIsDeleted === "false") {
      is_deleted = false;
    }

    return {
      page: Number(filters?.page) || DEFAULT_PAGE,
      size: Number(filters?.size) || DEFAULT_SIZE,
      sort: sortBy ? [{ id: sortBy, desc: sortDirection === "desc" }] : [],
      q: (filters?.q as string) || "",
      created_at: (filters?.created_at as string) || "",

      date: (filters?.date as string) || null,
      groupage,

      manifest_id: (filters?.manifest_id as string) || "",
      shipper_id: (filters?.shipper_id as string) || "",
      consignee_id: (filters?.consignee_id as string) || "",
      delivery_status: (filters?.delivery_status as string) || "",
      message_status: (filters?.message_status as string) || "",

      manifest_item_id: (filters?.manifest_item_id as string) || "",

      is_shipper,
      is_consignee,
      is_deleted,
    };
  }, [filters]);

  async function setPage(page: number) {
    await setFilters({ page });
  }

  async function setSize(size: number) {
    await setFilters({ size, page: 1 });
  }

  async function setSort(id: string, direction: SortDirection) {
    if (!id) {
      await setFilters({ sort: undefined, page: 1 } as any);
    } else {
      await setFilters({ sort: `${id},${direction}`, page: 1 } as any);
    }
  }

  async function setSearch(q: string) {
    await setFilters({ q, page: 1 } as any);
  }

  async function setCreatedAt(from: string | null, to: string | null) {
    if (!from && !to) {
      await setFilters({ created_at: undefined, page: 1 } as any);
      return;
    }
    const value = `${from || ""},${to || ""}`;
    await setFilters({ created_at: value, page: 1 } as any);
  }

  async function setDate(date: string | null) {
    if (!date) {
      await setFilters({ date: undefined, page: 1 } as any);
      return;
    }
    await setFilters({ date, page: 1 } as any);
  }

  async function setGroupage(groupage: BooleanOrNull) {
    if (groupage === null) {
      await setFilters({ groupage: undefined, page: 1 } as any);
      return;
    }
    await setFilters({ groupage, page: 1 } as any);
  }

  async function setManifestID(manifest_id: string[]) {
    const value = Array.isArray(manifest_id)
      ? manifest_id.length > 0
        ? manifest_id.join(",")
        : undefined
      : manifest_id || undefined;

    await setFilters({ manifest_id: value, page: 1 } as any);
  }

  async function setShipperID(shipper_id: string[]) {
    const value = Array.isArray(shipper_id)
      ? shipper_id.length > 0
        ? shipper_id.join(",")
        : undefined
      : shipper_id || undefined;

    await setFilters({ shipper_id: value, page: 1 } as any);
  }

  async function setConsigneeID(consignee_id: string[]) {
    const value = Array.isArray(consignee_id)
      ? consignee_id.length > 0
        ? consignee_id.join(",")
        : undefined
      : consignee_id || undefined;

    await setFilters({ consignee_id: value, page: 1 } as any);
  }

  async function setDeliveryStatus(delivery_status: string[]) {
    const value = Array.isArray(delivery_status)
      ? delivery_status.length > 0
        ? delivery_status.join(",")
        : undefined
      : delivery_status || undefined;

    await setFilters({ delivery_status: value, page: 1 } as any);
  }

  async function setMessageStatus(message_status: string[]) {
    const value = Array.isArray(message_status)
      ? message_status.length > 0
        ? message_status.join(",")
        : undefined
      : message_status || undefined;

    await setFilters({ message_status: value, page: 1 } as any);
  }

  async function setManifestItemID(manifest_item_id: string[]) {
    const value = Array.isArray(manifest_item_id)
      ? manifest_item_id.length > 0
        ? manifest_item_id.join(",")
        : undefined
      : manifest_item_id || undefined;

    await setFilters({ manifest_item_id: value, page: 1 } as any);
  }

  async function setIsShipper(is_shipper: BooleanOrNull) {
    if (is_shipper === null) {
      await setFilters({ is_shipper: undefined, page: 1 } as any);
      return;
    }
    await setFilters({ is_shipper, page: 1 } as any);
  }

  async function setIsConsignee(is_consignee: BooleanOrNull) {
    if (is_consignee === null) {
      await setFilters({ is_consignee: undefined, page: 1 } as any);
      return;
    }
    await setFilters({ is_consignee, page: 1 } as any);
  }

  async function setIsDeleted(is_deleted: BooleanOrNull) {
    if (is_deleted === null) {
      await setFilters({ is_deleted: undefined, page: 1 } as any);
      return;
    }
    await setFilters({ is_deleted, page: 1 } as any);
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
