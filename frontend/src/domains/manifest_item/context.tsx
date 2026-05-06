import type { CustomContextProps, CustomContextType } from '@/shared/lib/context.ts';
import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import { createContext, useContext, useMemo } from 'react';
import { OPERATIONS } from '@/domains/manifest_item/operations.ts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { emptyPaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import { returnParams } from '@/domains/manifest_item/operations.ts';

type ManifestItemContextType = CustomContextType<ManifestItem>;

const ManifestItemContext = createContext<ManifestItemContextType | null>(null);

export function ManifestItemProvider({ children, filters }: CustomContextProps) {
	const params = useMemo(() => returnParams(filters), [filters]);

	const query = useQuery({
		queryKey: ["manifest_items", params],
		queryFn: async () => await OPERATIONS.list(params),
		enabled: true, // TODO: This should change come authentication time
		placeholderData: keepPreviousData,
	});

	const queryAll = useQuery({
		queryKey: ["manifest_items", "all"],
		queryFn: async () => await OPERATIONS.listAll(),
		staleTime: 1000 * 60 * 10, // 10 mins
	});

	const manifestItemsMap = useMemo(() => {
		return (queryAll.data ?? []).reduce((acc, curr) => {
			acc[curr.id] = {
				hbl: curr.hbl,
				manifest_id: curr.manifest_id,
			}
			return acc;
		}, {} as Record<string, any>);
	}, [queryAll.data]);

	const value: ManifestItemContextType = {
		response: query.data || emptyPaginatedResponse<ManifestItem>(),
		all: queryAll.data || [],
		map: manifestItemsMap,
		loading: query.isLoading || queryAll.isLoading,
		error: query.error || queryAll.error,
	}

	return (
		<ManifestItemContext.Provider value={value}>
			{children}
		</ManifestItemContext.Provider>
	)
}

export function useManifestItemContext() {
	const context = useContext(ManifestItemContext);

	if (!context) {
		throw new Error("useManifestItemContext must be used within the ManifestItemProvider");
	}

	return context;
}

