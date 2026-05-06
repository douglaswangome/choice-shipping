import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import { api } from '@/shared/lib/api.ts';
import type { PaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import dayjs from 'dayjs';
import { returnParams as rp } from '@/shared/lib/returnParams.ts';

export async function returnParams(filters: Record<string, any> = {}) {
	return {
		...rp(filters),
		...(filters.manifest_id ? { manifest_id: filters.manifest_id } : {}),
		...(filters.shipper_id ? { shipper_id: filters.shipper_id } : {}),
		...(filters.consignee_id ? { consignee_id: filters.consignee_id } : {}),
		...(filters.delivery_status !== undefined && filters.delivery_status !== null ? { delivery_status: filters.delivery_status } : {}),
		...(filters.messaging_status !== undefined && filters.messaging_status !== null ? { messaging_status: filters.messaging_status } : {}),
	}
}

export const OPERATIONS = {
	getByID: async function (id: string): Promise<ManifestItem> {
		const response = await api.get<{ manifest_item: ManifestItem }>(`/manifest_items/${id}`);
		return response.data.manifest_item;
	},
	list: async function (filters: Record<string, any> = {}): Promise<PaginatedResponse<ManifestItem>> {
		const response = await api.get<{ manifest_items: PaginatedResponse<ManifestItem> }>("/manifest_items", {
			params: returnParams(filters),
		});
		return response.data.manifest_items;
	},
	listAll: async function (): Promise<ManifestItem[]> {
		const response = await api.get<{ manifest_items: ManifestItem[] }>("/manifest_items/all");
		return response.data.manifest_items;
	},
	download: async function (ids: string[] = [], filters: Record<string, any> = {}, subtitle: string) {
		const response = await api.post(
			"/manifest_items/export",
			{ ids, subtitle },
			{
				params: returnParams(filters),
				responseType: "blob",
			},
		);

		const url = URL.createObjectURL(new Blob([response.data]));
		const a = document.createElement("a");
		a.href = url;
		a.download = `manifest_items_report_${dayjs().format("YYYYMMDDHHmmss")}.pdf`;
		a.click();
		URL.revokeObjectURL(url);
	},
}

