import type { CustomContextProps, CustomContextType } from '@/shared/lib/context.ts';
import type { Manifest } from '@/domains/manifest/model.ts';
import { createContext, useContext, useMemo } from 'react';
import { OPERATIONS } from '@/domains/manifest/operations.ts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { emptyPaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import { returnParams } from '@/shared/lib/returnParams.ts';

type ManifestContextType = CustomContextType<Manifest>;

const ManifestContext = createContext<ManifestContextType | null>(null);

export function ManifestProvider({ children, filters }: CustomContextProps) {
	const params = useMemo(() => {
		return {
			...returnParams(filters),
			...(filters.date ? { date: filters.date } : {}),
			...(filters.groupage !== undefined && filters.groupage !== null ? { groupage: filters.groupage } : {}),
		}
	}, [filters]);

	const query = useQuery({
		queryKey: ["manifests", params],
		queryFn: async () => await OPERATIONS.list(params),
		enabled: true, // TODO: This should change come authentication time
		placeholderData: keepPreviousData,
	});

	const queryAll = useQuery({
		queryKey: ["manifests", "all"],
		queryFn: async () => await OPERATIONS.listAll(),
		staleTime: 1000 * 60 * 10, // 10 mins
	});

	const manifestsMap = useMemo(() => {
		return (queryAll.data ?? []).reduce((acc, curr) => {
			acc[curr.id] = {
				name: curr.name,
				date: curr.date,
			}
			return acc;
		}, {} as Record<string, any>);
	}, [queryAll.data]);

	const value: ManifestContextType = {
		response: query.data || emptyPaginatedResponse<Manifest>(),
		all: queryAll.data || [],
		map: manifestsMap,
		loading: query.isLoading || queryAll.isLoading,
		error: query.error || queryAll.error,
	}

	return (
		<ManifestContext.Provider value={value}>
			{children}
		</ManifestContext.Provider>
	)
}

export function useManifestContext() {
	const context = useContext(ManifestContext);

	if (!context) {
		throw new Error("useManifestContext must be used within the ManifestProvider");
	}

	return context;
}
