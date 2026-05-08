import type { Permission } from '@/domains/permission/model.ts';
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { OPERATIONS } from '@/domains/permission/operations.ts';

type PermissionContextType = {
	all: Permission[];
	map: Record<string, any>;
	loading: boolean;
	error: Error | null;
};

const PermissionContext = createContext<PermissionContextType | null>(null);

export function PermissionProvider({ children }: { children: ReactNode }) {
	const queryAll = useQuery({
		queryKey: ["permissions", "all"],
		queryFn: async () => await OPERATIONS.listAll(),
		staleTime: 1000 * 60 * 60 * 24 * 14, // 14 days
	});

	const allPermissions = useMemo(() => {
		return Array.isArray(queryAll.data) ? queryAll.data : [];
	}, [queryAll.data]);

	const permissionsMap = useMemo(() => {
		return allPermissions.reduce(
			(acc, permission) => {
				acc[permission.id] = {
					table_name: permission.table_name,
					action: permission.action,
				};
				return acc;
			},
			{} as Record<string, any>,
		);
	}, [allPermissions]);

	const value: PermissionContextType = {
		all: allPermissions,
		map: permissionsMap,
		loading: queryAll.isLoading,
		error: queryAll.error as Error || null,
	}

	return <PermissionContext.Provider value={value}>{children}</PermissionContext.Provider>;
}

export function usePermissionContext() {
	const context = useContext(PermissionContext);

	if (!context) {
		throw new Error("usePermissionContext must be used within the PermissionProvider");
	}

	return context;
}