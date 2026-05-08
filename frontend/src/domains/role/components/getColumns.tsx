import type { Role } from '@/domains/role/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { ActionIcon, Badge, Group, Menu, Text } from '@mantine/core';
import { DotsThreeIcon } from '@phosphor-icons/react';

type Props = {
	onView: (role: Role) => void;
	menuActions: (role: Role) => ReactNode;
};

export function getColumns({ onView, menuActions }: Props): ColumnDef<Role>[] {
	return [
		{
			id: 'name',
			header: 'Name',
			accessorKey: 'name',
			cell: ({ row }) => (
				<Text
					size="sm"
					fw={500}
					style={{ cursor: 'pointer' }}
					onClick={() => onView(row.original)}
				>
					{row.original.name}
				</Text>
			),
		},
		{
			id: 'description',
			header: 'Description',
			accessorKey: 'description',
			cell: ({ row }) => (
				<Text size="sm" c="dimmed" lineClamp={1}>
					{row.original.description || '—'}
				</Text>
			),
		},
		{
			id: 'permissions',
			header: 'Permissions',
			cell: ({ row }) => {
				const count = row.original.permissions?.length ?? 0;
				return (
					<Badge variant="light" color="blue" size="sm">
						{count} {count === 1 ? 'permission' : 'permissions'}
					</Badge>
				);
			},
		},
		{
			id: 'actions',
			header: '',
			cell: ({ row }) => (
				<Group justify="flex-end">
					<Menu withinPortal position="bottom-end" shadow="sm">
						<Menu.Target>
							<ActionIcon variant="subtle" color="gray">
								<DotsThreeIcon size={18} weight="bold" />
							</ActionIcon>
						</Menu.Target>
						<Menu.Dropdown>{menuActions(row.original)}</Menu.Dropdown>
					</Menu>
				</Group>
			),
		},
	];
}