import type { DestPort } from '@/domains/dest_port/model.ts';
import { api } from '@/shared/lib/api.ts';
import type { PaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import dayjs from 'dayjs';
import { returnParams } from '@/shared/lib/returnParams.ts';

export const OPERATIONS = {
	getByID: async function (id: string): Promise<DestPort> {
		const response = await api.get<{ dest_port: DestPort }>(`/dest_ports/${id}`);
		return response.data.dest_port;
	},
	list: async function (filters: Record<string, any> = {}): Promise<PaginatedResponse<DestPort>> {
		const response = await api.get<{ dest_ports: PaginatedResponse<DestPort> }>("/dest_ports", {
				params: returnParams(filters),
			}
		);
		return response.data.dest_ports;
	},
	listAll: async function (): Promise<DestPort[]> {
		const response = await api.get<{ dest_ports: DestPort[] }>("/dest_ports/all");
		return response.data.dest_ports
	},
	download: async function (ids: string[] = [], filters: Record<string, any> = {}, subtitle: string) {
		const response = await api.post(
			"/dest_ports/export",
			{ ids, subtitle },
			{
				params: returnParams(filters),
				responseType: "blob"
			},
		);

		const url = URL.createObjectURL(new Blob([response.data]))
		const a = document.createElement("a");
		a.href = url;
		a.download = `dest_ports_report_${dayjs().format("YYYYMMDDHHmmss")}.pdf`;
		a.click();
		URL.revokeObjectURL(url);
	}
}

