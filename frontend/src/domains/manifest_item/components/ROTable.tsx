import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import { Checkbox, Table } from '@mantine/core';

type Props = {
	manifestItem: ManifestItem;
}

export function ROTable({ manifestItem }: Props) {
	return (
		<Table
			variant={"vertical"}
			withTableBorder
			withColumnBorders
		>
			<Table.Tbody>
				<Table.Tr>
					<Table.Th w={"20%"} style={{ whiteSpace: "nowrap" }}>Manifest ID</Table.Th>
					<Table.Td>{manifestItem.manifestId}</Table.Td>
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
					<Table.Td>{(manifestItem.shippingOrders ?? []).join(", ")}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Shipper ID</Table.Th>
					<Table.Td>{manifestItem.shipperId}</Table.Td>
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
					<Table.Th>Consignee ID</Table.Th>
					<Table.Td>{manifestItem.consigneeId}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Destination Port ID</Table.Th>
					<Table.Td>{manifestItem.destPortId}</Table.Td>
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
						<Checkbox checked={manifestItem.needDelivery} />
					</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Remarks</Table.Th>
					<Table.Td>{manifestItem.remarks ?? ""}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Delivery Status</Table.Th>
					<Table.Td>{manifestItem.deliveryStatus}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Message Status</Table.Th>
					<Table.Td>{manifestItem.messageStatus}</Table.Td>
				</Table.Tr>
			</Table.Tbody>
		</Table>
	)
}

