import type { CustomContextProps, CustomContextType } from '@/shared/lib/context.ts';
import type { DestPort } from '@/domains/dest_port/model.ts';
import { createContext, useContext, useMemo } from 'react';
import { OPERATIONS } from '@/domains/dest_port/operations.ts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { emptyPaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import { returnParams } from '@/shared/lib/returnParams.ts';

type DestPortContextType = CustomContextType<DestPort>;

const DestPortContext = createContext<DestPortContextType | null>(null);

export function DestPortProvider({children, filters}: CustomContextProps) {
	const params = useMemo(() => returnParams(filters), [filters]);

	const query = useQuery({
		queryKey: ["dest_ports", params],
		queryFn: async () => await OPERATIONS.list(params),
		enabled: true, // TODO: This should change come authentication time
		placeholderData: keepPreviousData,
	});

	const queryAll = useQuery({
		queryKey: ["dest_ports", "all"],
		queryFn: async () => await OPERATIONS.listAll(),
		staleTime: 1000 * 60 * 10, // 10 mins
	});

	const allDestPorts = useMemo(() => {
		return Array.isArray(queryAll.data) ? queryAll.data : [];
	}, [queryAll.data]);

	const destPortsMap = useMemo(() => {
		return allDestPorts.reduce((acc, curr) => {
			acc[curr.id] = {
				city: curr.city,
				country: curr.country,
			}
			return acc;
		}, {} as Record<string, any>)
	}, [allDestPorts])

	const value: DestPortContextType = {
		response: query.data || emptyPaginatedResponse<DestPort>(),
		all: allDestPorts,
		map: destPortsMap,
		loading: query.isLoading || queryAll.isLoading,
		error: query.error || queryAll.error,
	}

	return (
		<DestPortContext.Provider value={value}>
			{children}
		</DestPortContext.Provider>
	)
}

export function useDestPortContext() {
	const context = useContext(DestPortContext);

	if (!context) {
		throw new Error("useDestPortProvider must be used within the DestPortProvider");
	}

	return context;
}

