import { useQuery } from '@tanstack/react-query';
import { OPERATIONS } from '@/domains/dest_port/operations.ts';

export function useGetDestPortByID(id: string) {
	return useQuery({
		queryKey: ["dest_ports", id],
		queryFn: async () => await OPERATIONS.getByID(id),
		enabled: true, // TODO: This should change come authentication time
	})
}

