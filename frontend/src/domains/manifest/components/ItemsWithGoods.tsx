import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import type { Party } from '@/domains/party/model.ts';
import {
	Accordion,
	Badge,
	Card,
	Divider,
	Group,
	Stack,
	Table,
	Text,
	Menu,
	ActionIcon,
	Button,
	Checkbox,
	Paper, NumberFormatter
} from '@mantine/core';
import { useMemo, useState } from 'react';
import {
	PaperPlaneTiltIcon,
	CheckSquareIcon,
	SquareIcon,
	PlusCircleIcon,
	DotsSixVerticalIcon
} from '@phosphor-icons/react';
import { DELIVERY_STATUSES, MESSAGING_STATUSES } from '@/domains/manifest_item/constants.ts';
import { useSendSMS } from '@/domains/manifest/mutations.ts';
import { useDisclosure } from '@mantine/hooks';
import { CreateModal } from '@/domains/delivery_note/components/CreateModal.tsx';

type Props = {
	manifest_id: string;
	items: ManifestItem[];
	goods: GoodsDescription[];
	parties: Record<string, Party>;
	isLoading: boolean;
}

export function ItemsWithGoods({ manifest_id, items, goods, parties, isLoading }: Props) {
	const sendSMS = useSendSMS(manifest_id);

	const goodsByItem = useMemo(() => {
		return goods.reduce((acc, gd) => {
			const key = gd.manifest_item_id;
			if (!acc[key]) {
				acc[key] = [];
			}
			acc[key].push(gd);
			return acc;
		}, {} as Record<string, GoodsDescription[]>);
	}, [goods]);

	const defaultOpenItems = useMemo(() => items.map((item) => item.id), [items]);
	const itemIDs = useMemo(() => items.map((item) => item.id), [items]);

	function findStatus(statuses: { label: string; value: string; color: string }[], value: string) {
		return statuses.find((status) => status.value === value);
	}

	function partyName(id: string) {
		return parties[id].name || id;
	}

	function consigneePhone(id: string) {
		return parties[id].phone || "";
	}

	const [selectedIDs, setSelectedIDs] = useState<Set<string>>(new Set());

	function toggleSelected(id: string) {
		setSelectedIDs((prev) => {
			const next = new Set(prev);
			if (next.has(id)) {
				next.delete(id);
			} else {
				next.add(id);
			}
			return next;
		});
	}

	function isSelected(id: string) {
		return selectedIDs.has(id);
	}

	function buildSMS(item: ManifestItem): string {
		return `${item.hbl} Arrived: ${item.quantity}pk/${item.cbm}CBM. Ksh ${item.amount} due. NO CASH. Paybill:329329/Acc:0102027539302. Collect in 3 days; or 100/CBM/day storage. Choice Shipping Kenya.`;
	}

	function handleSendMessage(item: ManifestItem) {
		const mobile = consigneePhone(item.consignee_id);
		const message = buildSMS(item);

		console.log({mobile, message});

		sendSMS.mutate({
			manifest_item_id: item.id,
			mobile,
			message,
		})
	}

	function handleBulkSendMessages() {
		const selectedItems = items.filter((item) => selectedIDs.has(item.id));
		selectedItems.forEach((item) => {
			const mobile = consigneePhone(item.consignee_id);
			const message = buildSMS(item);

			sendSMS.mutate({
				manifest_item_id: item.id,
				mobile,
				message,
			})
		});
	}

	const [deliveryNoteItem, setDeliveryNoteItem] = useState<ManifestItem | null>(null);
	const [deliveryNoteOpened, { open: openDeliveryNote, close: closeDeliveryNote }] = useDisclosure(false);

	function handleAddDeliveredQuantity(item: ManifestItem) {
		setDeliveryNoteItem(item);
		openDeliveryNote();
	}

	const selectedCount = selectedIDs.size;
	const allSelected = itemIDs.length > 0 && itemIDs.every((id) => selectedIDs.has(id));
	const someSelected = itemIDs.some((id) => selectedIDs.has(id));

	function toggleAllSelected() {
		setSelectedIDs(() => (allSelected ? new Set() : new Set(itemIDs)));
	}

	if (isLoading) {
		return (
			<Card withBorder>
				<Stack>
					<Group justify={"space-between"}>
						<Text fw={600}>Manifest Items</Text>
						<Badge color={"gray"}>Loading...</Badge>
					</Group>
					<Text c={"dimmed"} size={"sm"}>Fetching items and goods descriptions.</Text>
				</Stack>
			</Card>
		);
	}

	return (
		<Card withBorder>
			<Stack>
				<Group justify={"space-between"}>
					<Group gap={"sm"}>
						<Text fw={600}>Manifest Items</Text>
						<Badge>{items.length} items</Badge>
					</Group>
					<Group gap={"sm"}>
						<Badge color={selectedCount > 0 ? "teal" : "gray"}>
							{selectedCount} selected
						</Badge>
						<Checkbox
							label={"Select all"}
							checked={allSelected}
							indeterminate={!allSelected && someSelected}
							onChange={toggleAllSelected}
						/>
						<Menu withinPortal position={"bottom-end"} shadow={"md"}>
							<Menu.Target>
								<Button
									leftSection={<DotsSixVerticalIcon size={16} />}
									disabled={selectedCount === 0}
								>
									More Actions
								</Button>
							</Menu.Target>
							<Menu.Dropdown>
								<Menu.Item
									leftSection={<PaperPlaneTiltIcon size={16} />}
									onClick={handleBulkSendMessages}
									disabled={items.some((item) => selectedIDs.has(item.id) && item.message_status === "sent")}
								>
									Send Delivery Messages
								</Menu.Item>
							</Menu.Dropdown>
						</Menu>
					</Group>
				</Group>
				<Divider />

				{items.length === 0 ? (
					<Text c={"dimmed"} size={"sm"}>No manifest items found for this manifest.</Text>
				) : (
					<Accordion
						variant={"separated"}
						radius={"md"}
						chevronPosition={"right"}
						multiple
						defaultValue={defaultOpenItems}
					>
						{items.map((item) => {
							const itemGoods = goodsByItem[item.id] ?? [];
							return (
								<Accordion.Item key={item.id} value={item.id}>
									<Accordion.Control>
										<Group justify="space-between" w="100%">
											<Stack gap={2}>
												<Text fw={600}>{item.hbl}</Text>
												<Text size="xs" c="dimmed">
													Shipper: {partyName(item.shipper_id)} • Consignee: {partyName(item.consignee_id)}
												</Text>
											</Stack>
											<Group gap={6}>
												<Badge color={item.need_delivery ? "orange" : "gray"}>
													{item.need_delivery ? "Needs Delivery" : "No Delivery"}
												</Badge>
												{(() => {
													const deliveryStatus = findStatus(DELIVERY_STATUSES, item.delivery_status);
													return (
														<Badge color={deliveryStatus?.color || "gray"}>
															Delivery: {deliveryStatus?.label || item.delivery_status}
														</Badge>
													);
												})()}
												{(() => {
													const messagingStatus = findStatus(MESSAGING_STATUSES, item.message_status);
													return (
														<Badge color={messagingStatus?.color || "gray"}>
															Message: {messagingStatus?.label || item.message_status}
														</Badge>
													);
												})()}
												<Divider orientation={"vertical"} ml={"xs"}/>
												<ActionIcon
													c="default"
													component="span"
													role="button"
													tabIndex={0}
													variant="transparent"
													aria-label={isSelected(item.id) ? "Deselect item" : "Select item"}
													onMouseDown={(e) => e.stopPropagation()}
													onClick={(e) => {
														e.preventDefault();
														e.stopPropagation();
														toggleSelected(item.id);
													}}
													onKeyDown={(e) => {
														e.stopPropagation();
														if (e.key === "Enter" || e.key === " ") {
															e.preventDefault();
															toggleSelected(item.id);
														}
													}}
												>
													{isSelected(item.id) ? <CheckSquareIcon size={20} /> : <SquareIcon size={20} />}
												</ActionIcon>

												<Paper
													onClick={(e) => e.stopPropagation()}
													onMouseDown={(e) => e.stopPropagation()}
													onKeyDown={(e) => e.stopPropagation()}
													mr={"sm"}
												>
													<Menu withinPortal position="bottom-end" shadow="md">
														<Menu.Target>
															<ActionIcon
																component="span"
																role="button"
																tabIndex={0}
																aria-label="Item actions"
															>
																<DotsSixVerticalIcon size={16} />
															</ActionIcon>
														</Menu.Target>
														<Menu.Dropdown>
															<Menu.Item
																leftSection={<PaperPlaneTiltIcon size={16} />}
																onClick={() => handleSendMessage(item)}
																disabled={item.message_status === "sent"}
															>
																Send Delivery Message
															</Menu.Item>
															<Menu.Item
																leftSection={<PlusCircleIcon size={16} />}
																onClick={() => handleAddDeliveredQuantity(item)}
															>
																Add Delivered Quantity
															</Menu.Item>
														</Menu.Dropdown>
													</Menu>
												</Paper>
											</Group>
										</Group>
									</Accordion.Control>
									<Accordion.Panel>
										<Stack>
											<Group gap={10}>
												<Text size={"sm"}>Qty: <NumberFormatter value={item.quantity} thousandSeparator={","} decimalScale={2}/></Text>
												<Text size={"sm"}>CBM: <NumberFormatter value={item.cbm} thousandSeparator={","} decimalScale={2}/></Text>
												<Text size={"sm"}>Weight: <NumberFormatter value={item.weight} thousandSeparator={","} decimalScale={2}/></Text>
												<Text size={"sm"}>Amount: <NumberFormatter value={item.amount} thousandSeparator={","} decimalScale={2}/></Text>
												<Text size={"sm"}>Deposit: <NumberFormatter value={item.deposit} thousandSeparator={","} decimalScale={2}/></Text>
											</Group>
											{item.marks ? (
												<Text size={"sm"} c={"dimmed"}>Marks: {item.marks}</Text>
											) : null}
											{item.shipping_orders?.length ? (
												<Text size={"sm"} c={"dimmed"}>
													Orders: {item.shipping_orders.join(", ")}
												</Text>
											) : null}

											<Divider />

											<Text fw={600} size={"sm"}>Goods Descriptions</Text>
											{itemGoods.length === 0 ? (
												<Text c={"dimmed"} size={"sm"}>No goods descriptions for this item.</Text>
											) : (
												<Table withColumnBorders withTableBorder highlightOnHover>
													<Table.Thead>
														<Table.Tr>
															<Table.Th>Name</Table.Th>
															<Table.Th>Quantity</Table.Th>
															<Table.Th>Unit</Table.Th>
															<Table.Th>Delivered</Table.Th>
														</Table.Tr>
													</Table.Thead>
													<Table.Tbody>
														{itemGoods.map((gd) => (
															<Table.Tr key={gd.id}>
																<Table.Td>{gd.name}</Table.Td>
																<Table.Td>{gd.quantity}</Table.Td>
																<Table.Td>{gd.unit_of_measure_code}</Table.Td>
																<Table.Td>{gd.delivered_quantity}</Table.Td>
															</Table.Tr>
														))}
													</Table.Tbody>
												</Table>
											)}
										</Stack>
									</Accordion.Panel>
								</Accordion.Item>
							)
						})}
					</Accordion>
				)}
			</Stack>

			{deliveryNoteItem && (
				<CreateModal
					manifest_id={manifest_id}
					opened={deliveryNoteOpened}
					onClose={closeDeliveryNote}
					item={deliveryNoteItem}
					goods={goodsByItem[deliveryNoteItem.id] ?? []}
				/>
			)}
		</Card>
	);
}
