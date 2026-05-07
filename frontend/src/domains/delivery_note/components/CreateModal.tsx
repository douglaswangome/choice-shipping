import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import {
	Badge,
	Button,
	Divider,
	Group,
	Modal,
	NumberInput,
	Stack,
	Table,
	Text,
	Textarea,
} from '@mantine/core';
import { useState } from 'react';
import { useCreateDeliveryNote } from '@/domains/delivery_note/mutations.ts';

type DeliveryNoteItemInput = {
	goods_description_id: string;
	quantity_delivered: number;
};

type Props = {
	manifest_id: string;
	opened: boolean;
	onClose: () => void;
	item: ManifestItem;
	goods: GoodsDescription[];
};

export function CreateModal({ manifest_id, opened, onClose, item, goods }: Props) {
	const createDeliveryNote = useCreateDeliveryNote(manifest_id);

	const [quantities, setQuantities] = useState<Record<string, number>>(() =>
		Object.fromEntries(goods.map((gd) => [gd.id, 0]))
	);
	const [notes, setNotes] = useState<string>('');

	function handleQuantityChange(id: string, value: number) {
		setQuantities((prev) => ({ ...prev, [id]: value }));
	}

	function maxDeliverable(gd: GoodsDescription): number {
		return gd.quantity - (gd.delivered_quantity ?? 0);
	}

	function hasChanges(): boolean {
		return Object.values(quantities).some((q) => q > 0);
	}

	function handleClose() {
		setQuantities(Object.fromEntries(goods.map((gd) => [gd.id, 0])));
		setNotes('');
		onClose();
	}

	function handleSubmit() {
		const items: DeliveryNoteItemInput[] = Object.entries(quantities)
		.filter(([, qty]) => qty > 0)
		.map(([goods_description_id, quantity_delivered]) => ({
			goods_description_id,
			quantity_delivered,
		}));

		createDeliveryNote.mutate(
			{
				manifest_item_id: item.id,
				delivered_by: '', // TODO: replace with logged-in staff once auth is implemented
				delivered_by_id: null,
				delivered_at: new Date().toISOString(),
				notes: notes.trim() || null,
				items,
			},
			{
				onSuccess: () => handleClose(),
			}
		);
	}

	return (
		<Modal
			centered
			opened={opened}
			onClose={handleClose}
			title={
				<Stack gap={2}>
					<Text fw={600}>Add Delivery Note</Text>
					<Text size="xs" c="dimmed">
						HBL: {item.hbl} — {item.marks}
					</Text>
				</Stack>
			}
			size="lg"
		>
			<Stack>
				<Table withColumnBorders withTableBorder highlightOnHover>
					<Table.Thead>
						<Table.Tr>
							<Table.Th>Item</Table.Th>
							<Table.Th>Unit</Table.Th>
							<Table.Th>Remaining</Table.Th>
							<Table.Th>Delivering</Table.Th>
						</Table.Tr>
					</Table.Thead>
					<Table.Tbody>
						{goods.map((gd) => {
							const remaining = maxDeliverable(gd);
							const isFullyDelivered = remaining <= 0;
							return (
								<Table.Tr key={gd.id}>
									<Table.Td>{gd.name}</Table.Td>
									<Table.Td>
										<Badge size="xs" variant="outline">
											{gd.unit_of_measure_code}
										</Badge>
									</Table.Td>
									<Table.Td>
										<Badge color={isFullyDelivered ? 'green' : 'orange'}>
											{isFullyDelivered ? 'Fully delivered' : `${remaining} remaining`}
										</Badge>
									</Table.Td>
									<Table.Td>
										<NumberInput
											size="xs"
											min={0}
											max={remaining}
											value={quantities[gd.id] ?? 0}
											onChange={(val) =>
												handleQuantityChange(gd.id, typeof val === 'number' ? val : 0)
											}
											disabled={isFullyDelivered}
											w={80}
										/>
									</Table.Td>
								</Table.Tr>
							);
						})}
					</Table.Tbody>
				</Table>

				<Textarea
					label="Notes"
					placeholder="Any additional notes..."
					value={notes}
					onChange={(e) => setNotes(e.currentTarget.value)}
					rows={3}
				/>

				<Divider />

				<Group justify="flex-end">
					<Button
						variant="subtle"
						color="gray"
						onClick={handleClose}
						disabled={createDeliveryNote.isPending}
					>
						Cancel
					</Button>
					<Button
						onClick={handleSubmit}
						loading={createDeliveryNote.isPending}
						disabled={!hasChanges()}
					>
						Save Delivery Note
					</Button>
				</Group>
			</Stack>
		</Modal>
	);
}