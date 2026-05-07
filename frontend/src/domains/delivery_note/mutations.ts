import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { OPERATIONS } from "@/domains/delivery_note/operations.ts";

export function useGetDeliveryNoteByID(id: string) {
  return useQuery({
    queryKey: ["delivery_notes", id],
    queryFn: async () => await OPERATIONS.getByID(id),
    enabled: true, // TODO: This should change come authentication time
  });
}

export function useCreateDeliveryNote(manifest_id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["create-delivery-note"],
    mutationFn: OPERATIONS.create,
    onSuccess: async () => {
      toast.success("Delivery note created");
      await queryClient.invalidateQueries({ queryKey: ["delivery_notes"] });
      await queryClient.invalidateQueries({ queryKey: ["goods_descriptions"] });
      await queryClient.invalidateQueries({
        queryKey: ["manifest_items", "by_manifest", manifest_id],
      });
    },
    onError: () => toast.error("Failed to create delivery note"),
  });
}
