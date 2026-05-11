import type { Permission } from '@/domains/permission/model.ts';

export type Role = {
	id: string;
	name: string;
	description: string;
	permissions: Permission[];
	created_at: string;
};

export type CreateRoleRequest = {
	name: string;
	description: string;
	permission_ids: string[];
};

export type UpdateRoleRequest = {
	name: string;
	description: string;
	permission_ids: string[];
};

export type RoleFormValues = {
	name: string;
	description: string;
	permission_ids: string[];
};
