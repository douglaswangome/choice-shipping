import type { Manifest } from '@/domains/manifest/model.ts';
import { Badge, Card, Grid, Stack, Text } from '@mantine/core';

type Props = {
	manifest: Manifest;
}

export function ROCard({ manifest }: Props) {
	return (
		<Card withBorder radius="lg" padding="xl" maw={400} w="100%">
			<Stack gap="md">
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<div>
						<Text size="lg" fw={500}>{manifest.name}</Text>
						<Text size="sm" c="dimmed">Manifest</Text>
					</div>
					{manifest.groupage && (
						<Badge color="teal">Groupage</Badge>
					)}
				</div>

				<Grid>
					<Grid.Col span={6}>
						<Card withBorder={false} bg={"light-dark(var(--mantine-color-gray-1), var(--mantine-color-gray-8))"} radius="md" p="sm">
							<Text size="xs" c="dimmed" mb={4}>Date</Text>
							<Text size="sm" fw={500}>{manifest.date}</Text>
						</Card>
					</Grid.Col>
					<Grid.Col span={6}>
						<Card withBorder={false} bg={"light-dark(var(--mantine-color-gray-1), var(--mantine-color-gray-8))"} radius="md" p="sm">
							<Text size="xs" c="dimmed" mb={4}>Groupage</Text>
							<Text size="sm" fw={500} c={manifest.groupage ? "teal" : "dimmed"}>
								{manifest.groupage ? "Yes" : "No"}
							</Text>
						</Card>
					</Grid.Col>
				</Grid>

				{manifest.remarks && (
					<Card withBorder={false} bg="gray.0" radius="md" p="sm">
						<Text size="xs" c="dimmed" mb={4}>Remarks</Text>
						<Text size="sm">{manifest.remarks}</Text>
					</Card>
				)}
			</Stack>
		</Card>
	);
}