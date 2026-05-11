import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import {
	Badge,
	Button,
	Divider,
	Group,
	Modal,
	NumberInput,
	Select,
	SimpleGrid,
	Stack,
	Table,
	Text,
	Textarea, TextInput,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMemo } from 'react';
import { useCreateDeliveryNote } from '@/domains/delivery_note/mutations.ts';
import { usePartyContext } from '@/domains/party/context.tsx';
import { toOptions } from '@/utils/toOptions.ts';
import { useStaffContext } from '@/domains/staff/context.tsx';
import type { DeliveryNoteItemInput } from '@/domains/delivery_note/model.ts';
import { PhoneInput } from '@/components/PhoneInput.tsx';

type FormValues = {
	manifest_item_id: string;
	delivered_by_id: string;
	collected_by_id: string;
	received_by_name: string;  // ← split
	received_by_phone: string; // ← split
	delivered_at: string;
	notes: string;
	quantities: Record<string, number>;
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
	const { map: parties, loading: partiesLoading } = usePartyContext();
	const { map: staff, loading: staffLoading } = useStaffContext();

	const consigneeOptions = useMemo(() => {
		return toOptions(
			Object.fromEntries(
				Object.entries(parties).filter(([key, val]) => val.is_consignee && key === item.consignee_id)
			),
			{
				value: "id",
				format: (val) => `${val.name} (${val.phone ?? "No phone"})`,
			}
		);
	}, [parties, item.consignee_id]);

	const staffOptions = useMemo(() => {
		return toOptions(
			staff,
			{
				value: "id",
				format: (val) => String(val)
			},
		)
	}, [staff])

	const form = useForm<FormValues>({
		mode: 'controlled',
		initialValues: {
			manifest_item_id: item.id,
			delivered_by_id: '',
			collected_by_id: '',
			received_by_name: '',
			received_by_phone: '',
			delivered_at: new Date().toISOString(),
			notes: '',
			quantities: Object.fromEntries(goods.map((gd) => [gd.id, 0])),
		},
		validate: {
			delivered_by_id: (value, values) => {
				const filled = [value, values.collected_by_id, values.received_by_name].filter(Boolean);
				if (filled.length === 0) return "One of delivered by, collected by, or received by is required";
				if (filled.length > 1) return "Only one of delivered by, collected by, or received by can be set";
				return null;
			},
			collected_by_id: (value, values) => {
				const filled = [value, values.delivered_by_id, values.received_by_name].filter(Boolean);
				if (filled.length > 1) return "Only one of delivered by, collected by, or received by can be set";
				return null;
			},
			received_by_name: (value, values) => {
				const filled = [value, values.delivered_by_id, values.collected_by_id].filter(Boolean);
				if (filled.length > 1) return "Only one of delivered by, collected by, or received by can be set";
				if (!value && values.received_by_phone) return "Name is required when phone is provided";
				return null;
			},
			quantities: (value) => {
				const hasAny = Object.values(value).some((q) => q > 0);
				return hasAny ? null : "At least one item must have a quantity greater than 0";
			},
		},
		onSubmitPreventDefault: 'always',
	});

	function maxDeliverable(gd: GoodsDescription): number {
		return gd.quantity - (gd.delivered_quantity ?? 0);
	}

	function handleClose() {
		form.reset();
		onClose();
	}

	function handleSubmit(values: FormValues) {
		const items: DeliveryNoteItemInput[] = Object.entries(values.quantities)
		.filter(([, qty]) => qty > 0)
		.map(([goods_description_id, quantity_delivered]) => ({
			goods_description_id,
			quantity_delivered,
		}));

		const received_by = values.received_by_name
			? values.received_by_phone
				? `${values.received_by_name} (${values.received_by_phone})`
				: values.received_by_name
			: null;

		createDeliveryNote.mutate(
			{
				manifest_item_id: values.manifest_item_id,
				delivered_by_id: values.delivered_by_id || null,
				collected_by_id: values.collected_by_id || null,
				received_by,
				delivered_at: values.delivered_at,
				notes: values.notes.trim() || null,
				items,
			},
			{ onSuccess: handleClose }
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
			<form onSubmit={form.onSubmit(handleSubmit)}>
				<Stack>
					{/* Consignee — who is receiving */}
					<Select
						label="Consignee (Receiving Party)"
						placeholder="Select consignee"
						data={consigneeOptions}
						searchable
						clearable
						disabled={partiesLoading}
						nothingFoundMessage={partiesLoading ? "Loading..." : "No consignees found"}
						key={form.key("collected_by_id")}
						{...form.getInputProps("collected_by_id")}
					/>

					<Select
						label="Delivered By (Staff)"
						placeholder="Select staff who is delivering"
						data={staffOptions}
						searchable
						clearable
						disabled={staffLoading}
						nothingFoundMessage={staffLoading ? "Loading..." : "No staff found"}
						key={form.key("delivered_by_id")}
						{...form.getInputProps("delivered_by_id")}
					/>

					<SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
						<TextInput
							label="Received By (Name)"
							placeholder="Full name"
							key={form.key("received_by_name")}
							{...form.getInputProps("received_by_name")}
						/>
						<PhoneInput
							label="Received By (Phone)"
							placeholder="+254..."
							key={form.key("received_by_phone")}
							{...form.getInputProps("received_by_phone")}
						/>
					</SimpleGrid>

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
												disabled={isFullyDelivered}
												w={80}
												key={form.key(`quantities.${gd.id}`)}
												{...form.getInputProps(`quantities.${gd.id}`)}
												onChange={(val) =>
													form.setFieldValue(
														`quantities.${gd.id}`,
														typeof val === 'number' ? Math.min(val, remaining) : 0
													)
												}
											/>
										</Table.Td>
									</Table.Tr>
								);
							})}
						</Table.Tbody>
					</Table>

					{form.errors.quantities && (
						<Text c="red" size="sm">{form.errors.quantities}</Text>
					)}

					<Textarea
						label="Notes"
						placeholder="Any additional notes..."
						rows={3}
						key={form.key("notes")}
						{...form.getInputProps("notes")}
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
							type="submit"
							loading={createDeliveryNote.isPending}
						>
							Save Delivery Note
						</Button>
					</Group>
				</Stack>
			</form>
		</Modal>
	);
}