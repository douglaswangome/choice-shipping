import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { OPERATIONS } from "@/domains/staff/operations.ts";
import type {
  CreateStaffRequest,
  UpdateStaffRequest,
} from "@/domains/staff/model.ts";

export function useGetStaffByID(id: string) {
  return useQuery({
    queryKey: ["staff", id],
    queryFn: async () => await OPERATIONS.getByID(id),
    enabled: Boolean(id),
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["create-staff"],
    mutationFn: (payload: CreateStaffRequest) => OPERATIONS.create(payload),
    onSuccess: async () => {
      toast.success("Staff created");
      await queryClient.invalidateQueries({ queryKey: ["staff"] });
      await queryClient.invalidateQueries({ queryKey: ["staff", "all"] });
    },
    onError: () => toast.error("Failed to create staff"),
  });
}

export function useUpdateStaff(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["update-staff", id],
    mutationFn: (payload: UpdateStaffRequest) => OPERATIONS.update(id, payload),
    onSuccess: async () => {
      toast.success("Staff updated");
      await queryClient.invalidateQueries({ queryKey: ["staff"] });
      await queryClient.invalidateQueries({ queryKey: ["staff", id] });
      await queryClient.invalidateQueries({ queryKey: ["staff", "all"] });
    },
    onError: () => toast.error("Failed to update staff"),
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["delete-staff"],
    mutationFn: (id: string) => OPERATIONS.remove(id),
    onSuccess: async () => {
      toast.success("Staff deleted");
      await queryClient.invalidateQueries({ queryKey: ["staff"] });
      await queryClient.invalidateQueries({ queryKey: ["staff", "all"] });
    },
    onError: () => toast.error("Failed to delete staff"),
  });
}
