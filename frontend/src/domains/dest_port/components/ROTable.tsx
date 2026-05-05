import type { DestPort } from '@/domains/dest_port/model.ts';
import { Table } from '@mantine/core';

type Props = {
	destPort: DestPort;
}

export function ROTable({ destPort }:Props) {
	return (
		<Table
			variant={"vertical"}
			withTableBorder
			withColumnBorders
		>
			<Table.Tbody>
				<Table.Tr>
					<Table.Th w={"20%"} style={{ whiteSpace: "nowrap" }}>City</Table.Th>
					<Table.Td>{destPort.city}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Country</Table.Th>
					<Table.Td>{destPort.country}</Table.Td>
				</Table.Tr>
			</Table.Tbody>
		</Table>
	)
}

