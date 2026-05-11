import type { DestPort } from '@/domains/dest_port/model.ts';
import { Card, Stack, Text } from '@mantine/core';
import { Field } from '@/components/CustomTable/ROField.tsx';

type Props = {
	destPort: DestPort;
}

export function ROCard({ destPort }: Props) {
	return (
		<Card withBorder radius="md" p="lg">
			<Stack gap="sm">
				<Text size="sm" fw={600}>Destination Port</Text>
				<Field label="City" value={destPort.city} />
				<Field label="Country" value={destPort.country} />
			</Stack>
		</Card>
	);
}
