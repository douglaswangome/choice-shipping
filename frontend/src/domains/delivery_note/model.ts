export type CreateDeliveryNoteRequest = {
	manifest_item_id: string;
	collected_by_id: string | null;
	delivered_by_id: string | null;
	received_by: string | null;
	delivered_at: string;
	notes: string | null;
	items: DeliveryNoteItemInput[];
};

export type DeliveryNoteItemInput = {
	goods_description_id: string;
	quantity_delivered: number;
};

export type DeliveryNoteItem = {
	id: string;
	delivery_note_id: string;
	goods_description_id: string;
	quantity_delivered: number;
};

export type DeliveryNoteResponse = {
	id: string;
	manifest_item_id: string;
	name: string;
	collected_by_id: string | null;
	delivered_by_id: string | null;
	received_by: string | null;
	delivered_at: string;
	notes: string | null;
	items?: DeliveryNoteItem[];
	created_at: string;
	updated_at: string;
};
