import type { DeliveryNoteResponse } from "@/domains/delivery_note/model.ts";
import { Badge, Stack, Table, Text } from "@mantine/core";
import { useManifestItemContext } from "@/domains/manifest_item/context.tsx";
import { useManifestContext } from "@/domains/manifest/context.tsx";
import { useGoodsDescriptionContext } from "@/domains/goods_description/context.tsx";
import { LoadingContainer } from "@/components/LoadingContainer.tsx";
import dayjs from "dayjs";

type Props = {
  deliveryNote: DeliveryNoteResponse;
};

export function ROTable({ deliveryNote }: Props) {
  const { map: manifestItems, loading: manifestItemsLoading } =
    useManifestItemContext();
  const { map: manifests, loading: manifestsLoading } = useManifestContext();
  const { map: goodsDescriptions, loading: goodsDescriptionsLoading } =
    useGoodsDescriptionContext();

  if (manifestItemsLoading || manifestsLoading || goodsDescriptionsLoading) {
    return <LoadingContainer />;
  }

  const manifestItem = manifestItems[deliveryNote.manifest_item_id];
  const manifestName = manifestItem
    ? (manifests[manifestItem.manifest_id]?.name ?? manifestItem.manifest_id)
    : deliveryNote.manifest_item_id;
  const manifestLabel = manifestItem
    ? `${manifestItem.hbl} (${manifestName})`
    : deliveryNote.manifest_item_id;
  const items = deliveryNote.items ?? [];

  return (
    <Stack>
      <Table variant={"vertical"} withTableBorder withColumnBorders>
        <Table.Tbody>
          <Table.Tr>
            <Table.Th w={"20%"} style={{ whiteSpace: "nowrap" }}>
              Manifest Item
            </Table.Th>
            <Table.Td>{manifestLabel}</Table.Td>
          </Table.Tr>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Td>{deliveryNote.name}</Table.Td>
          </Table.Tr>
          <Table.Tr>
            <Table.Th>Delivered By</Table.Th>
            <Table.Td>{deliveryNote.delivered_by}</Table.Td>
          </Table.Tr>
          <Table.Tr>
            <Table.Th>Delivered At</Table.Th>
            <Table.Td>
              {dayjs(deliveryNote.delivered_at).format("YYYY-MM-DD HH:mm")}
            </Table.Td>
          </Table.Tr>
          <Table.Tr>
            <Table.Th>Notes</Table.Th>
            <Table.Td>{deliveryNote.notes || "-"}</Table.Td>
          </Table.Tr>
        </Table.Tbody>
      </Table>

      <Stack gap={"xs"}>
        <Text fw={600} size={"sm"}>
          Delivered Items
        </Text>
        {items.length === 0 ? (
          <Text c={"dimmed"} size={"sm"}>
            No items for this delivery note.
          </Text>
        ) : (
          <Table withColumnBorders withTableBorder highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Item</Table.Th>
                <Table.Th>Quantity</Table.Th>
                <Table.Th>Unit</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {items.map((item) => {
                const goods = goodsDescriptions[item.goods_description_id];
                return (
                  <Table.Tr key={item.id}>
                    <Table.Td>
                      {goods?.name ?? item.goods_description_id}
                    </Table.Td>
                    <Table.Td>{item.quantity_delivered}</Table.Td>
                    <Table.Td>
                      <Badge size={"xs"} variant={"outline"}>
                        {goods?.unit_of_measure_code ?? "-"}
                      </Badge>
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        )}
      </Stack>
    </Stack>
  );
}
