import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import { Badge, Card, Checkbox, Divider, Stack, Text } from '@mantine/core';
import { useManifestContext } from '@/domains/manifest/context.tsx';
import { usePartyContext } from '@/domains/party/context.tsx';
import { useDestPortContext } from '@/domains/dest_port/context.tsx';
import { DELIVERY_STATUSES, MESSAGING_STATUSES } from '@/domains/manifest_item/constants.ts';
import { LoadingContainer } from '@/components/LoadingContainer.tsx';
import { Field } from '@/components/CustomTable/ROField.tsx';

type Props = {
	manifestItem: ManifestItem;
}

export function ROCard({ manifestItem }: Props) {
	const { map: manifests, loading: manifestsLoading } = useManifestContext();
	const { map: parties, loading: partiesLoading } = usePartyContext();
	const { map: dest_ports, loading: destPortsLoading } = useDestPortContext();

	if (manifestsLoading || partiesLoading || destPortsLoading) {
		return <LoadingContainer />;
	}

	const deliveryStatusObj = DELIVERY_STATUSES.find(s => s.value === manifestItem.delivery_status);
	const messagingStatusObj = MESSAGING_STATUSES.find(s => s.value === manifestItem.message_status);

	const shipper = parties[manifestItem.shipper_id];
	const consignee = parties[manifestItem.consignee_id];

	return (
		<Stack>
			{/* General */}
			<Card withBorder radius="md" p="lg">
				<Text size="sm" fw={600} mb="sm">General</Text>
				<Stack gap="xs">
					<Field label="Manifest" value={<Text size="sm">{manifests[manifestItem.manifest_id].name}</Text>} />
					<Field label="HBL" value={<Text size="sm">{manifestItem.hbl}</Text>} />
					<Field label="Marks" value={<Text size="sm">{manifestItem.marks}</Text>} />
					<Field
						label="Shipping Orders"
						value={<Text size="sm">{(manifestItem.shipping_orders || []).join(', ') || '—'}</Text>}
					/>
				</Stack>
			</Card>

			{/* Parties */}
			<Card withBorder radius="md" p="lg">
				<Text size="sm" fw={600} mb="sm">Parties</Text>
				<Stack gap="xs">
					<Field
						label="Shipper"
						value={<Text size="sm">{shipper.name} ({shipper.phone})</Text>}
					/>
					<Field
						label="Consignee"
						value={<Text size="sm">{consignee.name} ({consignee.phone})</Text>}
					/>
					<Field label="Destination Port" value={<Text size="sm">{dest_ports[manifestItem.dest_port_id]}</Text>} />
				</Stack>
			</Card>

			{/* Cargo */}
			<Card withBorder radius="md" p="lg">
				<Text size="sm" fw={600} mb="sm">Cargo</Text>
				<Stack gap="xs">
					<Field label="Quantity" value={<Text size="sm">{manifestItem.quantity}</Text>} />
					<Field label="CBM" value={<Text size="sm">{manifestItem.cbm}</Text>} />
					<Field label="Weight" value={<Text size="sm">{manifestItem.weight}</Text>} />
					<Field label="Need Delivery" value={<Checkbox checked={manifestItem.need_delivery} disabled />} />
					<Field label="Remarks" value={<Text size="sm">{manifestItem.remarks ?? '—'}</Text>} />
				</Stack>
			</Card>

			{/* Financials */}
			<Card withBorder radius="md" p="lg">
				<Text size="sm" fw={600} mb="sm">Financials</Text>
				<Stack gap="xs">
					<Field label="Amount" value={<Text size="sm">{manifestItem.amount}</Text>} />
					<Field label="Deposit" value={<Text size="sm">{manifestItem.deposit}</Text>} />
				</Stack>
			</Card>

			{/* Status */}
			<Card withBorder radius="md" p="lg">
				<Text size="sm" fw={600} mb="sm">Status</Text>
				<Stack gap="xs">
					<Field
						label="Delivery Status"
						value={
							<Badge color={deliveryStatusObj?.color ?? 'gray'}>
								{manifestItem.delivery_status}
							</Badge>
						}
					/>
					<Divider />
					<Field
						label="Message Status"
						value={
							<Badge color={messagingStatusObj?.color ?? 'gray'}>
								{manifestItem.message_status}
							</Badge>
						}
					/>
				</Stack>
			</Card>
		</Stack>
	);
}

