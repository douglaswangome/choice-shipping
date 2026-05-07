import type { DeliveryNoteResponse } from "@/domains/delivery_note/model.ts";
import type { ColumnDef } from "@tanstack/react-table";
import { Text } from "@mantine/core";
import type { ColumnParams } from "@/shared/lib/columnParams.ts";
import { RowActions } from "@/components/CustomTable/RowActions.tsx";
import dayjs from "dayjs";

type Props = {
  manifests: Record<string, any>;
  manifestItems: Record<string, any>;
} & ColumnParams<DeliveryNoteResponse>;

export function getColumns({
  manifests,
  manifestItems,
  onView,
  menuActions,
}: Props): ColumnDef<DeliveryNoteResponse>[] {
  return [
    {
      accessorKey: "id",
      header: "ID",
      enableHiding: true,
      enableColumnFilter: true,
      cell: ({ row }) => <Text>{row.original.id}</Text>,
    },
    {
      accessorKey: "name",
      header: "Name",
      enableSorting: true,
      cell: ({ row }) => <Text>{row.original.name}</Text>,
    },
    {
      header: "Manifest Item",
      enableHiding: true,
      enableColumnFilter: true,
      cell: ({ row }) => {
        const note = row.original;
        const manifestItem = manifestItems[note.manifest_item_id];
        const manifestName = manifestItem
          ? (manifests[manifestItem.manifest_id]?.name ??
            manifestItem.manifest_id)
          : note.manifest_item_id;
        const label = manifestItem
          ? `${manifestItem.hbl} (${manifestName})`
          : note.manifest_item_id;
        return <Text>{label}</Text>;
      },
    },
    {
      accessorKey: "delivered_by",
      header: "Delivered By",
      enableSorting: true,
      cell: ({ row }) => <Text>{row.original.delivered_by}</Text>,
    },
    {
      accessorKey: "delivered_at",
      header: "Delivered At",
      enableSorting: true,
      cell: ({ row }) => (
        <Text>
          {dayjs(row.original.delivered_at).format("YYYY-MM-DD HH:mm")}
        </Text>
      ),
    },
    {
      id: "actions",
      enableHiding: false,
      enableColumnFilter: false,
      enableSorting: false,
      size: 36,
      cell: ({ row }) => (
        <RowActions
          item={row.original}
          name={"Delivery Note"}
          columnParams={{ onView, menuActions }}
        />
      ),
    },
  ];
}
