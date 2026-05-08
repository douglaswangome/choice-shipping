import type { ReactNode } from 'react';
import { Group, Text } from '@mantine/core';

export function Field({ label, value }: { label: string; value: ReactNode }) {
	return (
		<Group justify="space-between" wrap="nowrap" gap="xl">
			<Text size="sm" fw={500} c="dimmed" miw={120}>
				{label}
			</Text>
			<Text size="sm" ta="right">{value}</Text>
		</Group>
	);
}