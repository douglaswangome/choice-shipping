export type ManifestItem = {
	id: string;
	manifest_id: string;
	hbl: string;
	marks: string;
	shipping_orders: string[];
	force_shipper: boolean;
	shipper_id: string;
	quantity: number;
	cbm: number;
	weight: number;
	force_consignee: boolean;
	consignee_id: string;
	dest_port_id: string;
	amount: number;
	deposit: number;
	need_delivery: boolean;
	remarks: string | null;
	delivery_status: string;
	message_status: string;
}

