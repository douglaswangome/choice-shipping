import type { CustomContextProps, CustomContextType } from '@/shared/lib/context.ts';
import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import { createContext, useContext, useMemo } from 'react';
import { OPERATIONS } from '@/domains/goods_description/operations.ts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { emptyPaginatedResponse } from '@/shared/lib/paginatedResponse.ts';
import { returnParams } from '@/shared/lib/returnParams.ts';

type GoodsDescriptionContextType = CustomContextType<GoodsDescription>;

const GoodsDescriptionContext = createContext<GoodsDescriptionContextType | null>(null);

export function GoodsDescriptionProvider({children, filters}: CustomContextProps) {
	const params = useMemo(() => returnParams(filters), [filters]);

	const query = useQuery({
		queryKey: ["goods_descriptions", params],
		queryFn: async () => await OPERATIONS.list(params),
		enabled: true, // TODO: This should change come authentication time
		placeholderData: keepPreviousData,
	});

	const queryAll = useQuery({
		queryKey: ["goods_descriptions", "all"],
		queryFn: async () => await OPERATIONS.listAll(),
		staleTime: 1000 * 60 * 10, // 10 mins
	});

	const goodsDescriptionsMap = useMemo(() => {
		return (queryAll.data ?? []).reduce((acc, curr) => {
			acc[curr.id] = {
				name: curr.name,
				quantity: curr.quantity,
				unit_of_measure_code: curr.unit_of_measure_code,
				delivered_quantity: curr.delivered_quantity,
				manifest_item_id: curr.manifest_item_id,
			}
			return acc;
		}, {} as Record<string, any>)
	}, [queryAll.data])

	const value: GoodsDescriptionContextType = {
		response: query.data || emptyPaginatedResponse<GoodsDescription>(),
		all: queryAll.data || [],
		map: goodsDescriptionsMap,
		loading: query.isLoading || queryAll.isLoading,
		error: query.error || queryAll.error,
	}

	return (
		<GoodsDescriptionContext.Provider value={value}>
			{children}
		</GoodsDescriptionContext.Provider>
	)
}

export function useGoodsDescriptionContext() {
	const context = useContext(GoodsDescriptionContext);

	if (!context) {
		throw new Error("useGoodsDescriptionProvider must be used within the GoodsDescriptionProvider");
	}

	return context;
}
