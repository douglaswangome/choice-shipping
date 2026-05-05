import { useQuery } from '@tanstack/react-query';
import { OPERATIONS } from '@/domains/manifest/operations.ts';

export function useGetManifestByID(id: string) {
	return useQuery({
		queryKey: ["manifests", id],
		queryFn: async () => await OPERATIONS.getByID(id),
		enabled: true, // TODO: This should change come authentication time
	})
}

