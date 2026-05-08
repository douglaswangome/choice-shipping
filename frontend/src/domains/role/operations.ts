import type { CreateRoleRequest, Role, UpdateRoleRequest, } from "@/domains/role/model.ts";
import { api } from "@/shared/lib/api.ts";
import type { PaginatedResponse } from "@/shared/lib/paginatedResponse.ts";
import dayjs from "dayjs";
import { returnParams as rp } from "@/shared/lib/returnParams.ts";

export function returnParams(filters: Record<string, any> = {}) {
	return {
		...rp(filters),
	};
}

export const OPERATIONS = {
	list: async function (
		filters: Record<string, any> = {},
	): Promise<PaginatedResponse<Role>> {
		const response = await api.get<{ roles: PaginatedResponse<Role> }>(
			"/roles",
			{
				params: returnParams(filters),
			},
		);
		return response.data.roles;
	},
	listAll: async function (): Promise<Role[]> {
		const response = await api.get<{ roles: Role[] }>("/roles/all");
		return response.data.roles;
	},
	create: async function (payload: CreateRoleRequest): Promise<Role> {
		const response = await api.post<{ role: Role }>("/roles", payload);
		return response.data.role;
	},
	getByID: async function (id: string): Promise<Role> {
		const response = await api.get<{ role: Role }>(`/roles/${id}`);
		return response.data.role;
	},
	update: async function (
		id: string,
		payload: UpdateRoleRequest,
	): Promise<Role> {
		const response = await api.put<{ role: Role }>(`/roles/${id}`, payload);
		return response.data.role;
	},
	remove: async function (id: string): Promise<void> {
		await api.delete(`/roles/${id}`);
	},
	download: async function (
		ids: string[] = [],
		filters: Record<string, any> = {},
		subtitle: string,
	) {
		const response = await api.post(
			"/roles/export",
			{ ids, subtitle },
			{
				params: returnParams(filters),
				responseType: "blob",
			},
		);

		const url = URL.createObjectURL(new Blob([response.data]));
		const a = document.createElement("a");
		a.href = url;
		a.download = `roles_report_${dayjs().format("YYYYMMDDHHmmss")}.pdf`;
		a.click();
		URL.revokeObjectURL(url);
	},
};
