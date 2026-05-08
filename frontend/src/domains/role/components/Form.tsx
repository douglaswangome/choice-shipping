import {
	Badge,
	Button,
	Checkbox,
	Divider,
	Group,
	Loader,
	ScrollArea,
	Stack,
	Table,
	Text,
	TextInput,
	Textarea,
} from '@mantine/core';
import { useMemo } from 'react';
import { usePermissionContext } from '@/domains/permission/context.tsx';
import type { Permission } from '@/domains/permission/model.ts';
import { ACTION_COLORS } from '@/domains/role/constants.ts';

const ACTION_ORDER = ['create', 'read', 'update', 'delete', 'export'];

type Props = {
	name: string;
	description: string;
	permission_ids: string[];
	onNameChange: (val: string) => void;
	onDescriptionChange: (val: string) => void;
	onPermissionChange: (ids: string[]) => void;
	onSubmit: () => void;
	onCancel: () => void;
	submitLabel?: string;
	isSubmitting?: boolean;
};

export function Form({
	name,
	description,
	permission_ids,
	onNameChange,
	onDescriptionChange,
	onPermissionChange,
	onSubmit,
	onCancel,
	submitLabel = 'Submit Role',
	isSubmitting = false,
}: Props) {
	const { all: permissions, loading: permissionsLoading } = usePermissionContext();

	// Group permissions by table_name
	const grouped = useMemo(() => {
		return permissions.reduce(
			(acc, p) => {
				if (!acc[p.table_name]) acc[p.table_name] = {};
				acc[p.table_name][p.action] = p;
				return acc;
			},
			{} as Record<string, Record<string, Permission>>,
		);
	}, [permissions]);

	const tables = useMemo(() => Object.keys(grouped).sort(), [grouped]);

	function isChecked(id: string) {
		return permission_ids.includes(id);
	}

	function togglePermission(id: string) {
		if (permission_ids.includes(id)) {
			onPermissionChange(permission_ids.filter((p) => p !== id));
		} else {
			onPermissionChange([...permission_ids, id]);
		}
	}

	function toggleTable(tableName: string) {
		const tablePerms = Object.values(grouped[tableName]).map((p) => p.id);
		const allChecked = tablePerms.every((id) => permission_ids.includes(id));
		if (allChecked) {
			onPermissionChange(permission_ids.filter((id) => !tablePerms.includes(id)));
		} else {
			const merged = Array.from(new Set([...permission_ids, ...tablePerms]));
			onPermissionChange(merged);
		}
	}

	function isTableChecked(tableName: string) {
		const tablePerms = Object.values(grouped[tableName]).map((p) => p.id);
		return tablePerms.every((id) => permission_ids.includes(id));
	}

	function isTableIndeterminate(tableName: string) {
		const tablePerms = Object.values(grouped[tableName]).map((p) => p.id);
		const some = tablePerms.some((id) => permission_ids.includes(id));
		const all = tablePerms.every((id) => permission_ids.includes(id));
		return some && !all;
	}

	function toggleAll() {
		const allIDs = permissions.map((p) => p.id);
		const allChecked = allIDs.every((id) => permission_ids.includes(id));
		onPermissionChange(allChecked ? [] : allIDs);
	}

	const allChecked = permissions.length > 0 && permissions.every((p) => permission_ids.includes(p.id));
	const someChecked = permissions.some((p) => permission_ids.includes(p.id));

	return (
		<Stack>
			<TextInput
				label="Name"
				placeholder="e.g. Operations Manager"
				value={name}
				onChange={(e) => onNameChange(e.currentTarget.value)}
				required
			/>
			<Textarea
				label="Description"
				placeholder="What does this role do?"
				value={description}
				onChange={(e) => onDescriptionChange(e.currentTarget.value)}
				rows={3}
			/>

			<Divider label="Permissions" labelPosition="left" />

			{permissionsLoading ? (
				<Group justify="center" py="md">
					<Loader size="sm" />
					<Text size="sm" c="dimmed">Loading permissions...</Text>
				</Group>
			) : (
				<>
					<Group justify="space-between">
						<Text size="sm" c="dimmed">
							{permission_ids.length} of {permissions.length} permissions selected
						</Text>
						<Checkbox
							label="Select all"
							checked={allChecked}
							indeterminate={!allChecked && someChecked}
							onChange={toggleAll}
						/>
					</Group>

					<ScrollArea h={360} offsetScrollbars={"y"}>
						<Table withTableBorder withColumnBorders highlightOnHover>
							<Table.Thead>
								<Table.Tr>
									<Table.Th w={180}>Table</Table.Th>
									{ACTION_ORDER.map((action) => (
										<Table.Th key={action} ta="center">
											<Badge size="xs" color={ACTION_COLORS[action]}>
												{action}
											</Badge>
										</Table.Th>
									))}
								</Table.Tr>
							</Table.Thead>
							<Table.Tbody>
								{tables.map((tableName) => (
									<Table.Tr key={tableName}>
										<Table.Td>
											<Group gap="xs">
												<Checkbox
													size="xs"
													checked={isTableChecked(tableName)}
													indeterminate={isTableIndeterminate(tableName)}
													onChange={() => toggleTable(tableName)}
												/>
												<Text size="sm" fw={500}>
													{tableName.replace(/_/g, ' ')}
												</Text>
											</Group>
										</Table.Td>
										{ACTION_ORDER.map((action) => {
											const perm = grouped[tableName]?.[action];
											return (
												<Table.Td key={action} ta="center">
													{perm ? (
														<Checkbox
															size="xs"
															checked={isChecked(perm.id)}
															onChange={() => togglePermission(perm.id)}
														/>
													) : (
														<Text size="xs" c="dimmed">—</Text>
													)}
												</Table.Td>
											);
										})}
									</Table.Tr>
								))}
							</Table.Tbody>
						</Table>
					</ScrollArea>
				</>
			)}

			<Divider />

			<Group justify="flex-end">
				<Button variant="subtle" color="gray" onClick={onCancel} disabled={isSubmitting}>
					Cancel
				</Button>
				<Button onClick={onSubmit} loading={isSubmitting} disabled={permission_ids.length === 0}>
					{submitLabel}
				</Button>
			</Group>
		</Stack>
	);
}