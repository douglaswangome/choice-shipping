import {
  type ColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  type RowSelectionState,
  useReactTable,
} from "@tanstack/react-table";
import type { PaginatedResponse } from "@/shared/lib/paginatedResponse.ts";
import { useState } from "react";
import type { WithID } from "@/shared/lib/withID.ts";
import { useTableState } from "@/hooks/use-table-state.ts";
import type { AnyRoute } from "@tanstack/react-router";

type Props<T extends AnyRoute, TData> = {
  route: T;
  data: PaginatedResponse<TData>;
  columns: ColumnDef<TData>[];
  columnVisibility?: Record<string, boolean>;
};

export function useTable<T extends AnyRoute, TData extends WithID>({
  route,
  data,
  columns,
  columnVisibility = {},
}: Props<T, TData>) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const {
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
    setMessagingStatus,
    setManifestItemID,
    setIsShipper,
    setIsConsignee,
    setIsDeleted,
  } = useTableState(route);

  const table = useReactTable({
    data: data.content,
    columns,
    state: {
      rowSelection,
      pagination: {
        pageIndex: state.page - 1,
        pageSize: state.size,
      },
      sorting: state.sort,
    },
    enableRowSelection: true,
    getRowId: (row) => String(row.id),
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),

    manualPagination: true,
    pageCount: data.total.pages,
    onPaginationChange: async (updater) => {
      const next =
        typeof updater === "function"
          ? updater({ pageIndex: state.page - 1, pageSize: state.size })
          : updater;
      await setPage(next.pageIndex + 1);
      await setSize(next.pageSize);
    },
    getPaginationRowModel: getPaginationRowModel(),

    manualSorting: true,
    onSortingChange: async (updater) => {
      const next =
        typeof updater === "function" ? updater(state.sort) : updater;
      const first = next[0];
      await setSort(first?.id ?? "", first?.desc ? "desc" : "asc");
    },

    initialState: {
      columnVisibility: {
        id: false,
        ...columnVisibility,
      },
    },
  });

  return {
    table,
    state,
    setPage,
    setSize,
    setSearch,
    setCreatedAt,
    setDate,
    setGroupage,
    setManifestID,
    setShipperID,
    setConsigneeID,
    setDeliveryStatus,
    setMessagingStatus,
    setManifestItemID,
    setIsShipper,
    setIsConsignee,
    setIsDeleted,
  };
}
