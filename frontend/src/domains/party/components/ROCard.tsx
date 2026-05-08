import type { Party } from '@/domains/party/model.ts';
import { Card, Checkbox, Text } from '@mantine/core';
import { Field } from '@/components/CustomTable/ROField.tsx';

type Props = {
	party: Party;
}

export function ROCard({ party }: Props) {
	return (
		<Card withBorder radius="md" p="lg">
			<Field label="Name" value={<Text size="sm">{party.name}</Text>} />
			<Field label="Phone" value={<Text size="sm">{party.phone}</Text>} />
			<Field label="Shipper" value={<Checkbox checked={party.is_shipper} disabled />} />
			<Field label="Consignee" value={<Checkbox checked={party.is_consignee} disabled />} />
		</Card>
	);
}