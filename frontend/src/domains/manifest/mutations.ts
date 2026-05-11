import { useMutation, useQuery } from '@tanstack/react-query';
import { OPERATIONS } from '@/domains/manifest/operations.ts';
import type { CreateManifestRequest, ManifestHeader, SendSMSRequest } from '@/domains/manifest/model.ts';
import { toast } from 'sonner';
import { queryClient } from '@/shared/lib/queryClient.ts';

export function useGetManifestByID(id: string) {
	return useQuery({
		queryKey: ["manifests", id],
		queryFn: async () => await OPERATIONS.getByID(id),
		enabled: true, // TODO: This should change come authentication time
	})
}

export function useCreateManifest() {
	return useMutation({
		mutationKey: ["create-manifest"],
		mutationFn: async (payload: CreateManifestRequest) => await OPERATIONS.create(payload.header, payload.items),
		onSuccess: async (manifest: ManifestHeader) => {
			toast.success("Manifest created successfully", { description: `${manifest.name} (${manifest.date})` })
			await queryClient.invalidateQueries({
				queryKey: ["manifests", "manifests-items", "parties", "goods-descriptions", "dest-ports"],
			});
		},
		onError: async (_) => toast.error("Manifest create failed"),
	})
}

export function useSendSMS(manifest_id: string) {
	return useMutation({
		mutationKey: ["sendSMS"],
		mutationFn: async (payload: SendSMSRequest) => await OPERATIONS.sendSMS(manifest_id, payload),
		onSuccess: async (result) => {
			toast.success(result.message)
			await queryClient.invalidateQueries({
				queryKey: ["manifest_items", "by_manifest", manifest_id],
			})
		},
		onError: (error: Error) => toast.error(error.message),
	})
}
