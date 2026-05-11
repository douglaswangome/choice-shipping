import type { DeliveryNoteResponse } from "@/domains/delivery_note/model.ts";
import { Badge, Card, Stack, Table, Text } from "@mantine/core";
import { useManifestItemContext } from "@/domains/manifest_item/context.tsx";
import { useManifestContext } from "@/domains/manifest/context.tsx";
import { useGoodsDescriptionContext } from "@/domains/goods_description/context.tsx";
import { useStaffContext } from "@/domains/staff/context.tsx";
import { LoadingContainer } from "@/components/LoadingContainer.tsx";
import dayjs from "dayjs";

type Props = {
  deliveryNote: DeliveryNoteResponse;
};

export function ROCard({ deliveryNote }: Props) {
  const { map: manifestItems, loading: manifestItemsLoading } =
    useManifestItemContext();
  const { map: manifests, loading: manifestsLoading } = useManifestContext();
  const { map: goodsDescriptions, loading: goodsDescriptionsLoading } =
    useGoodsDescriptionContext();
  const { map: staffMap, loading: staffLoading } = useStaffContext();

  if (
    manifestItemsLoading ||
    manifestsLoading ||
    goodsDescriptionsLoading ||
    staffLoading
  ) {
    return <LoadingContainer />;
  }

  const manifestItem = manifestItems[deliveryNote.manifest_item_id];
  const manifest = manifestItem ? manifests[manifestItem.manifest_id] : undefined;
  const manifestName = manifestItem
    ? (manifest?.name ?? manifestItem.manifest_id)
    : deliveryNote.manifest_item_id;
  const manifestLabel = manifestItem
    ? `${manifestItem.hbl} (${manifestName})`
    : deliveryNote.manifest_item_id;
  const items = deliveryNote.items ?? [];
  const deliveredAtLabel = deliveryNote.delivered_at
    ? dayjs(deliveryNote.delivered_at).format("YYYY-MM-DD HH:mm")
    : "-";
  const collectedByLabel = deliveryNote.collected_by_id
    ? (staffMap[deliveryNote.collected_by_id] ?? deliveryNote.collected_by_id)
    : "-";
  const deliveredByLabel = deliveryNote.delivered_by_id
    ? (staffMap[deliveryNote.delivered_by_id] ?? deliveryNote.delivered_by_id)
    : "-";
  const receivedByLabel = deliveryNote.received_by || "-";

  return (
    <Card withBorder radius="md" p="lg">
      <Stack>
        <Text size="sm" fw={600}>
          Delivery Note
        </Text>
        <Table variant={"vertical"} withTableBorder withColumnBorders>
          <Table.Tbody>
            <Table.Tr>
              <Table.Th w={"20%"} style={{ whiteSpace: "nowrap" }}>
                Manifest Item
              </Table.Th>
              <Table.Td>{manifestLabel}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>ID</Table.Th>
              <Table.Td>{deliveryNote.id}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Td>{deliveryNote.name}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>Collected By</Table.Th>
              <Table.Td>{collectedByLabel}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>Delivered By</Table.Th>
              <Table.Td>{deliveredByLabel}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>Received By</Table.Th>
              <Table.Td>{receivedByLabel}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>Delivered At</Table.Th>
              <Table.Td>{deliveredAtLabel}</Table.Td>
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
    </Card>
  );
}
