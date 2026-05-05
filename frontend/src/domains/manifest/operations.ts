import type { Manifest } from '@/domains/manifest/model.ts';
import { api } from '@/shared/lib/api.ts';
import type { PaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import dayjs from 'dayjs';
import { returnParams } from '@/shared/lib/returnParams.ts';

export const OPERATIONS = {
	getByID: async function (id: string): Promise<Manifest> {
		const response = await api.get<{ manifest: Manifest }>(`/manifests/${id}`);
		return response.data.manifest;
	},
	list: async function (filters: Record<string, any> = {}): Promise<PaginatedResponse<Manifest>> {
		const response = await api.get<{ manifests: PaginatedResponse<Manifest> }>("/manifests", {
			params: {
				...returnParams(filters),
				...(filters.date ? { date: filters.date } : {}),
				...(filters.groupage !== undefined && filters.groupage !== null ? { groupage: filters.groupage } : {}),
			},
		});
		return response.data.manifests;
	},
	listAll: async function (): Promise<Manifest[]> {
		const response = await api.get<{ manifests: Manifest[] }>("/manifests/all");
		return response.data.manifests;
	},
	download: async function (ids: string[] = [], filters: Record<string, any> = {}, subtitle: string) {
		const response = await api.post(
			"/manifests/export",
			{ ids, subtitle },
			{
				params: {
					...returnParams(filters),
					...(filters.date ? { date: filters.date } : {}),
					...(filters.groupage !== undefined && filters.groupage !== null ? { groupage: filters.groupage } : {}),
				},
				responseType: "blob",
			},
		);

		const url = URL.createObjectURL(new Blob([response.data]));
		const a = document.createElement("a");
		a.href = url;
		a.download = `manifests_report_${dayjs().format("YYYYMMDDHHmmss")}.pdf`;
		a.click();
		URL.revokeObjectURL(url);
	},
}
