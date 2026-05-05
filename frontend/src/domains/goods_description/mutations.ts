import { useQuery } from '@tanstack/react-query';
import { OPERATIONS } from '@/domains/goods_description/operations.ts';

export function useGetGoodsDescriptionByID(id: string) {
	return useQuery({
		queryKey: ["goods_descriptions", id],
		queryFn: async () => await OPERATIONS.getByID(id),
		enabled: true, // TODO: This should change come authentication time
	})
}

