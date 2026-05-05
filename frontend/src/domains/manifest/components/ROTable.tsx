import type { Manifest } from '@/domains/manifest/model.ts';
import { Checkbox, Table } from '@mantine/core';

type Props = {
	manifest: Manifest;
}

export function ROTable({ manifest }: Props) {
	return (
		<Table
			variant={"vertical"}
			withTableBorder
			withColumnBorders
		>
			<Table.Tbody>
				<Table.Tr>
					<Table.Th w={"20%"} style={{ whiteSpace: "nowrap" }}>Name</Table.Th>
					<Table.Td>{manifest.name}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Date</Table.Th>
					<Table.Td>{manifest.date}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Groupage</Table.Th>
					<Table.Td>
						<Checkbox checked={manifest.groupage} />
					</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Remarks</Table.Th>
					<Table.Td>{manifest.remarks ?? ""}</Table.Td>
				</Table.Tr>
			</Table.Tbody>
		</Table>
	)
}

