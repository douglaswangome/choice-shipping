import { api } from '@/shared/lib/api.ts';
import type { Manifest } from '@/domains/manifest/model.ts';
import type { DeliveryNoteResponse } from '@/domains/delivery_note/model.ts';
import type { Party } from '@/domains/party/model.ts';
import type { PaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import dayjs from 'dayjs';
import type { GoodsDescription } from '@/domains/goods_description/model.ts';

export type DateRange = {
	from: string | null; // YYYY-MM-DD
	to: string | null;   // YYYY-MM-DD
};

const defaultFrom = `${dayjs().startOf('month').format('YYYY-MM-DD')}`;
const defaultTo = `${dayjs().endOf('month').format('YYYY-MM-DD')}`

export async function fetchManifestStats({
	from = defaultFrom,
	to = defaultTo
}: DateRange): Promise<PaginatedResponse<Manifest>> {
	const response = await api.get<{ manifests: PaginatedResponse<Manifest> }>('/manifests', {
		params: {
			created_at: `${from},${to}`,
			page: 1,
			size: 9999,
		},
	});
	return response.data.manifests;
}

export async function fetchDeliveryNoteStats({
	from = defaultFrom,
	to = defaultTo
}: DateRange): Promise<PaginatedResponse<DeliveryNoteResponse>> {
	const response = await api.get<{ delivery_notes: PaginatedResponse<DeliveryNoteResponse> }>('/delivery_notes', {
		params: {
			created_at: `${from},${to}`,
			page: 1,
			size: 9999,
		},
	});
	return response.data.delivery_notes;
}

export async function fetchPartyStats({
	from = defaultFrom,
	to = defaultTo
}: DateRange): Promise<PaginatedResponse<Party>> {
	const response = await api.get<{ parties: PaginatedResponse<Party> }>('/parties', {
		params: {
			created_at: `${from},${to}`,
			page: 1,
			size: 9999,
		},
	});
	return response.data.parties;
}

export async function fetchGoodsDescriptionStats({
	from = defaultFrom,
	to = defaultTo
}: DateRange): Promise<PaginatedResponse<GoodsDescription>> {
	const response = await api.get<{ goods_descriptions: PaginatedResponse<GoodsDescription> }>('/goods_descriptions', {
		params: {
			created_at: `${from},${to}`,
			page: 1,
			size: 9999,
		},
	});
	return response.data.goods_descriptions;
}