export type CreateDeliveryNoteRequest = {
  manifest_item_id: string;
  delivered_by: string;
  delivered_by_id: string | null;
  delivered_at: string;
  notes: string | null;
  items: {
    goods_description_id: string;
    quantity_delivered: number;
  }[];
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
  delivered_by: string;
  delivered_by_id: string | null;
  delivered_at: string;
  notes: string | null;
  items?: DeliveryNoteItem[];
  created_at: string;
  updated_at: string;
};
