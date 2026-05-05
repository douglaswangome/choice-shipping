import type { Party } from '@/domains/party/model.ts';
import { Checkbox, Table } from '@mantine/core';

type Props = {
	party: Party;
}

export function ROTable({ party }:Props) {
	return (
		<Table
			variant={"vertical"}
			withTableBorder
			withColumnBorders
		>
			<Table.Tbody>
				<Table.Tr>
					<Table.Th w={"20%"} style={{ whiteSpace: "nowrap" }}>Name</Table.Th>
					<Table.Td>{party.name}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Phone</Table.Th>
					<Table.Td>{party.phone}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Shipper</Table.Th>
					<Table.Td>
						<Checkbox checked={party.is_shipper} disabled />
					</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Consignee</Table.Th>
					<Table.Td>
						<Checkbox checked={party.is_consignee} disabled />
					</Table.Td>
				</Table.Tr>
			</Table.Tbody>
		</Table>
	)
}