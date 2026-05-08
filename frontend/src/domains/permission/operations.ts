import type { Permission } from '@/domains/permission/model.ts';
import { api } from '@/shared/lib/api.ts';

export const OPERATIONS = {
	listAll: async function (): Promise<Permission[]> {
		const response = await api.get<{ permissions: Permission[] }>('permissions/all');
		return response.data.permissions;
	}
}