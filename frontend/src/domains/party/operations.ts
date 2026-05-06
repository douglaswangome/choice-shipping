import type { Party } from '@/domains/party/model.ts';
import { api } from '@/shared/lib/api.ts';
import type { PaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import dayjs from 'dayjs';
import { returnParams as rp } from '@/shared/lib/returnParams.ts';

export function returnParams(filters: Record<string, any> = {}) {
	return {
		...rp(filters),
		...(filters.is_shipper !== undefined && filters.is_shipper !== null ? { is_shipper: filters.is_shipper } : {}),
		...(filters.is_consignee !== undefined && filters.is_consignee !== null ? { is_consignee: filters.is_consignee } : {}),
	}
}

export const OPERATIONS = {
	getByID: async function (id: string): Promise<Party> {
		const response = await api.get<{ party: Party }>(`/parties/${id}`);
		return response.data.party;
	},
	list: async function (filters: Record<string, any> = {}): Promise<PaginatedResponse<Party>> {
		const response = await api.get <{ parties: PaginatedResponse<Party> }>("/parties", {
				params: returnParams(filters),
			}
		);
		return response.data.parties;
	},
	listAll: async function (): Promise<Party[]> {
		// NOTE: `/parties` is paginated; `/parties/all` returns a plain array.
		const response = await api.get <{ parties: Party[] }>("/parties/all");
		return response.data.parties
	},
	download: async function (ids: string[] = [], filters: Record<string, any> = {}, subtitle: string) {
		const response = await api.post(
			"/parties/export",
			{ ids, subtitle },
			{
				params: returnParams(filters),
				responseType: "blob"
			},
		);

		const url = URL.createObjectURL(new Blob([response.data]))
		const a = document.createElement("a");
		a.href = url;
		a.download = `parties_report_${dayjs().format("YYYYMMDDHHmmss")}.pdf`;
		a.click();
		URL.revokeObjectURL(url);
	}
}