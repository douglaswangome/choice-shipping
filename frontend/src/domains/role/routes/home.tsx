import { useRoleContext } from '@/domains/role/context.tsx';
import { useNavigate } from '@tanstack/react-router';
import { useTable } from '@/hooks/use-table.ts';
import { routes } from '@/domains/role/routes/index.tsx';
import type { Role } from '@/domains/role/model.ts';
import { getColumns } from '@/domains/role/components/getColumns.tsx';
import { HomePage } from '@/components/HomePage.tsx';
import { OPERATIONS } from '@/domains/role/operations.ts';
import { buildSubtitle } from '@/utils/buildSubtitle.ts';
import { useMemo, useState } from 'react';
import { Button, Menu } from '@mantine/core';
import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { DeleteModal } from '@/domains/role/components/DeleteModal.tsx';
import { useDeleteRole } from '@/domains/role/mutations.ts';

export function Home() {
	const { response, loading } = useRoleContext();
	const navigate = useNavigate();
	const deleteRole = useDeleteRole();
	const [deleteOpen, setDeleteOpen] = useState(false);
	const [selected, setSelected] = useState<Role | null>(null);

	const { table, state, setPage, setSize, setSearch } = useTable<
		typeof routes,
		Role
	>({
		route: routes,
		data: response,
		columns: getColumns({
			onView: async (role) =>
				await navigate({ to: '/roles/view/$id', params: { id: role.id } }),
			menuActions: (role) => (
				<>
					<Menu.Item
						leftSection={<PencilSimpleIcon size={16} />}
						onClick={() =>
							navigate({ to: '/roles/update/$id', params: { id: role.id } })
						}
					>
						Edit Role
					</Menu.Item>
					<Menu.Item
						color="red"
						leftSection={<TrashIcon size={16} />}
						onClick={() => {
							setSelected(role);
							setDeleteOpen(true);
						}}
					>
						Delete Role
					</Menu.Item>
				</>
			),
		}),
	});

	const subtitleBase = 'List of roles in the system';
	const subtitle = useMemo(() => buildSubtitle(subtitleBase, []), []);

	return (
		<>
			<HomePage<Role, typeof routes>
				info={{
					title: 'Roles',
					description: 'List of roles in the system',
				}}
				subtitle={subtitle}
				table={table}
				bottom={{
					state,
					setPage,
					setSize,
					pages: response.total.pages,
					items: response.total.items,
				}}
				loading={loading}
				search={{ q: state.q, handleSearch: setSearch }}
				filters={{
					value: {},
					children: null,
				}}
				onExport={(ids, filters) => OPERATIONS.download(ids, filters, subtitle)}
				routes={routes}
				addButton={
					<Button
						leftSection={<PlusIcon size={16} />}
						onClick={() => navigate({ to: '/roles/add' })}
					>
						Add Role
					</Button>
				}
			/>
			<DeleteModal
				opened={deleteOpen}
				onClose={() => {
					setDeleteOpen(false);
					setSelected(null);
				}}
				onConfirm={() => {
					if (!selected) return;
					deleteRole.mutate(selected.id, {
						onSuccess: () => {
							setDeleteOpen(false);
							setSelected(null);
						},
					});
				}}
				loading={deleteRole.isPending}
				roleName={selected?.name}
			/>
		</>
	);
}