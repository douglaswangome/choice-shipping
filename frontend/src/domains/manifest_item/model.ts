export type ManifestItem = {
	id: string;
	manifestId: string;
	hbl: string;
	marks: string;
	shippingOrders: string[];
	forceShipper: boolean;
	shipperId: string;
	quantity: number;
	cbm: number;
	weight: number;
	forceConsignee: boolean;
	consigneeId: string;
	destPortId: string;
	amount: number;
	deposit: number;
	needDelivery: boolean;
	remarks: string | null;
	deliveryStatus: string;
	messageStatus: string;
}

