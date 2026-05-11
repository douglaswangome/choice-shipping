import type { Role } from '@/domains/role/model.ts';
import { Badge, Card, Divider, Group, Stack, Text } from '@mantine/core';
import { ACTION_COLORS } from '@/domains/role/constants.ts';
import { Field } from '@/components/CustomTable/ROField.tsx';

type Props = {
	role: Role;
};

export function ROCard({ role }: Props) {
	const grouped = role.permissions.reduce(
		(acc, p) => {
			if (!acc[p.table_name]) acc[p.table_name] = [];
			acc[p.table_name].push(p);
			return acc;
		},
		{} as Record<string, typeof role.permissions>,
	);

	const tables = Object.keys(grouped).sort();

	return (
		<Stack>
			<Card withBorder radius="md" p="lg">
				<Stack gap="sm">
					<Text size="sm" fw={600}>Role Details</Text>
					<Field label="Name" value={role.name} />
					<Field
						label="Description"
						value={
							<Text size="sm" c={role.description ? undefined : 'dimmed'}>
								{role.description || '—'}
							</Text>
						}
					/>
				</Stack>
			</Card>

			<Card withBorder radius="md" p="lg">
				<Text size="sm" fw={600} mb="sm">
					Permissions
					<Text span c="dimmed" fw={400} ml={6}>
						({role.permissions.length})
					</Text>
				</Text>

				{role.permissions.length === 0 ? (
					<Text size="sm" c="dimmed">No permissions assigned.</Text>
				) : (
					<Stack gap="xs">
						{tables.map((tableName, i) => (
							<Stack key={tableName} gap={6}>
								{i > 0 && <Divider />}
								<Group justify="space-between" wrap="nowrap" gap="xl">
									<Text size="sm" fw={500} c="dimmed" miw={160}>
										{tableName.replace(/_/g, ' ')}
									</Text>
									<Group gap={4} justify="flex-end">
										{grouped[tableName].map((p) => (
											<Badge
												key={p.id}
												size="sm"
												color={ACTION_COLORS[p.action] ?? 'gray'}
											>
												{p.action}
											</Badge>
										))}
									</Group>
								</Group>
							</Stack>
						))}
					</Stack>
				)}
			</Card>
		</Stack>
	);
}