import type { CustomContextProps, CustomContextType } from '@/shared/lib/context.ts';
import type { Party } from '@/domains/party/model.ts';
import { createContext, useContext, useMemo } from 'react';
import { OPERATIONS } from '@/domains/party/operations.ts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { emptyPaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import { returnParams } from '@/shared/lib/returnParams.ts';

type PartyContextType = CustomContextType<Party>;

const PartyContext = createContext<PartyContextType | null>(null);

export function PartyProvider({children, filters}: CustomContextProps) {
	const params = useMemo(() => returnParams(filters), [filters]);

	const query = useQuery({
		queryKey: ["parties", params],
		queryFn: async () => await OPERATIONS.list(params),
		enabled: true, // TODO: This should change come authentication time
		placeholderData: keepPreviousData,
	});

	const queryAll = useQuery({
		queryKey: ["parties", "all"],
		queryFn: async () => await OPERATIONS.listAll(),
		staleTime: 1000 * 60 * 10, // 10 mins
	});

	 const partiesMap = useMemo(() => {
		 return (queryAll.data ?? []).reduce((acc, curr) => {
			 acc[curr.id] = {
				 name: curr.name,
				 phone: curr.phone,
				 is_consignee: curr.is_consignee,
				 is_shipper: curr.is_shipper,
			 }
			 return acc;
		 }, {} as Record<string, any>)
	 }, [queryAll.data])

	const value: PartyContextType = {
		response: query.data || emptyPaginatedResponse<Party>(),
		all: queryAll.data || [],
		map: partiesMap,
		loading: query.isLoading || queryAll.isLoading,
		error: query.error || queryAll.error,
	}

	return (
		<PartyContext.Provider value={value}>
			{children}
		</PartyContext.Provider>
	)
}

export function usePartyContext() {
	const context = useContext(PartyContext);

	if (!context) {
		throw new Error("usePartyProvider must be used within the PartyProvider");
	}

	return context;
}