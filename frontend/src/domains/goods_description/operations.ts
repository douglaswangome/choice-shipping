import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import { api } from '@/shared/lib/api.ts';
import type { PaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import dayjs from 'dayjs';
import { returnParams as rp } from '@/shared/lib/returnParams.ts';

export function returnParams(filters: Record<string, any> = {}) {
	return {
		...rp(filters),
		...(filters.manifest_item_id ? { manifest_item_id: filters.manifest_item_id } : {}),
	}
}

export const OPERATIONS = {
	getByID: async function (id: string): Promise<GoodsDescription> {
		const response = await api.get<{ goods_description: GoodsDescription }>(`/goods_descriptions/${id}`);
		return response.data.goods_description;
	},
	list: async function (filters: Record<string, any> = {}): Promise<PaginatedResponse<GoodsDescription>> {
		const response = await api.get<{ goods_descriptions: PaginatedResponse<GoodsDescription> }>("/goods_descriptions", {
			params: returnParams(filters),
		});
		return response.data.goods_descriptions;
	},
	listAll: async function (): Promise<GoodsDescription[]> {
		const response = await api.get<{ goods_descriptions: GoodsDescription[] }>("/goods_descriptions/all");
		return response.data.goods_descriptions;
	},
	download: async function (ids: string[] = [], filters: Record<string, any> = {}, subtitle: string) {
		const response = await api.post(
			"/goods_descriptions/export",
			{ ids, subtitle },
			{
				params: returnParams(filters),
				responseType: "blob",
			},
		);

		const url = URL.createObjectURL(new Blob([response.data]));
		const a = document.createElement("a");
		a.href = url;
		a.download = `goods_descriptions_report_${dayjs().format("YYYYMMDDHHmmss")}.pdf`;
		a.click();
		URL.revokeObjectURL(url);
	},
}
