import { useQuery } from '@tanstack/react-query';
import { OPERATIONS } from '@/domains/party/operations.ts';

export function useGetPartyByID(id: string) {
	return useQuery({
		queryKey: ["parties", id],
		queryFn: async () => await OPERATIONS.getByID(id),
		enabled: true, // TODO: This should change come authentication time
	})
}