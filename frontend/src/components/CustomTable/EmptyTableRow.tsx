import { Table } from "@mantine/core";

type Props = {
	colSpan: number;
}

export function EmptyTableRow({colSpan}: Props) {
	return (
		<Table.Tr>
			<Table.Td height={120} colSpan={colSpan} align={"center"}>
				No items added yet
			</Table.Td>
		</Table.Tr>
	);
}