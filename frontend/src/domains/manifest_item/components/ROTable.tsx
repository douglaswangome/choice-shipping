import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import { Badge, Checkbox, Table } from '@mantine/core';
import { useManifestContext } from '@/domains/manifest/context.tsx';
import { usePartyContext } from '@/domains/party/context.tsx';
import { useDestPortContext } from '@/domains/dest_port/context.tsx';
import { DELIVERY_STATUSES, MESSAGING_STATUSES } from '@/domains/manifest_item/constants.ts';
import { LoadingContainer } from '@/components/LoadingContainer.tsx';

type Props = {
	manifestItem: ManifestItem;
}

export function ROTable({ manifestItem }: Props) {
	const { map: manifests, loading: manifestsLoading } = useManifestContext();
	const { map: parties, loading: partiesLoading } = usePartyContext();
	const { map: dest_ports, loading: destPortsLoading } = useDestPortContext();

	const deliveryStatusObj = DELIVERY_STATUSES.find(s => s.value === manifestItem.delivery_status);
	const messagingStatusObj = MESSAGING_STATUSES.find(s => s.value === manifestItem.message_status);

	if (manifestsLoading || partiesLoading || destPortsLoading) {
		return <LoadingContainer />;
	}

	return (
		<Table
			variant={"vertical"}
			withTableBorder
			withColumnBorders
		>
			<Table.Tbody>
				<Table.Tr>
					<Table.Th w={"20%"} style={{ whiteSpace: "nowrap" }}>Manifest</Table.Th>
					<Table.Td>{manifests[manifestItem.manifest_id].name}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>HBL</Table.Th>
					<Table.Td>{manifestItem.hbl}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Marks</Table.Th>
					<Table.Td>{manifestItem.marks}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Shipping Orders</Table.Th>
					<Table.Td>{(manifestItem.shipping_orders || []).join(", ")}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Shipper</Table.Th>
					<Table.Td>{parties[manifestItem.shipper_id].name}({parties[manifestItem.shipper_id].phone})</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Quantity</Table.Th>
					<Table.Td>{manifestItem.quantity}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>CBM</Table.Th>
					<Table.Td>{manifestItem.cbm}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Weight</Table.Th>
					<Table.Td>{manifestItem.weight}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Consignee</Table.Th>
					<Table.Td>{parties[manifestItem.consignee_id].name}({parties[manifestItem.consignee_id].phone})</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Destination Port ID</Table.Th>
					<Table.Td>{dest_ports[manifestItem.dest_port_id]}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Amount</Table.Th>
					<Table.Td>{manifestItem.amount}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Deposit</Table.Th>
					<Table.Td>{manifestItem.deposit}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Need Delivery</Table.Th>
					<Table.Td>
						<Checkbox checked={manifestItem.need_delivery} />
					</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Remarks</Table.Th>
					<Table.Td>{manifestItem.remarks ?? ""}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Delivery Status</Table.Th>
					<Table.Td>
						<Badge color={deliveryStatusObj?.color || "gray"}>{manifestItem.delivery_status}</Badge>
					</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Message Status</Table.Th>
					<Table.Td>
						<Badge color={messagingStatusObj?.color || "gray"}>{manifestItem.message_status}</Badge>
					</Table.Td>
				</Table.Tr>
			</Table.Tbody>
		</Table>
	)
}

