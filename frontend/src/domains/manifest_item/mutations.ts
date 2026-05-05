import { useQuery } from '@tanstack/react-query';
import { OPERATIONS } from '@/domains/manifest_item/operations.ts';

export function useGetManifestItemByID(id: string) {
	return useQuery({
		queryKey: ["manifest_items", id],
		queryFn: async () => await OPERATIONS.getByID(id),
		enabled: true, // TODO: This should change come authentication time
	})
}

