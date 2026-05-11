export interface ExtractedParty {
	name: string;
	contact: string | null;
}

export interface ExtractedPort {
	city: string | null;
	country: string | null;
}

export interface ExtractedGood {
	name: string;
	quantity: number;
	unit_of_measure: string;
}

export interface ExtractedManifestItem {
	hbl: string;
	marks: string;
	shipping_orders: string[];
	shipper: ExtractedParty;
	goods: ExtractedGood[];
	quantity: number;
	cbm: number;
	weight: number;
	consignee: ExtractedParty;
	destination_port: ExtractedPort;
	amount: number;
	deposit: number;
	need_delivery: boolean;
	remarks: string | null;
}

export type Manifest = {
	id: string;
	name: string;
	groupage: boolean;
	remarks: string | null;
	date: string; // YYYY-MM-DD
	cbm: number;
	weight: number;
	amount: number;
	created_at: string;
	updated_at: string;
}

export type ManifestHeader = {
	name: string;
	groupage: boolean;
	remarks: string | null;
	date: string; // YYYY-MM-DD
	cbm: number;
	weight: number;
	amount: number;
}

export type ManifestPageData = {
	page_number: number;
	header: ManifestHeader | null; // null on continuation pages
	items: ExtractedManifestItem[];
}

export type SSEPageEvent = {
	type: 'page';
	total_pages: number;
	data: ManifestPageData;
}

export type SSEErrorEvent = {
	type: 'error';
	page_number: number;
	total_pages: number;
	message: string;
}

export type SSEDoneEvent = {
	type: 'done';
	total_pages: number;
	processed_pages: number;
	skipped_pages: number;
}

export type SSEEvent = SSEPageEvent | SSEErrorEvent | SSEDoneEvent;

export type SendSMSRequest = {
	manifest_item_id: string;
	mobile: string;
	message: string;
}

export type CreateManifestRequest = {
	header: ManifestHeader;
	items: ExtractedManifestItem[];
}