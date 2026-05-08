import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { OPERATIONS } from "@/domains/role/operations.ts";
import type {
  CreateRoleRequest,
  UpdateRoleRequest,
} from "@/domains/role/model.ts";

export function useGetRoleByID(id: string) {
  return useQuery({
    queryKey: ["roles", id],
    queryFn: async () => await OPERATIONS.getByID(id),
    enabled: Boolean(id),
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["create-role"],
    mutationFn: (payload: CreateRoleRequest) => OPERATIONS.create(payload),
    onSuccess: async () => {
      toast.success("Role created");
      await queryClient.invalidateQueries({ queryKey: ["roles"] });
      await queryClient.invalidateQueries({ queryKey: ["roles", "all"] });
    },
    onError: () => toast.error("Failed to create role"),
  });
}

export function useUpdateRole(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["update-role", id],
    mutationFn: (payload: UpdateRoleRequest) => OPERATIONS.update(id, payload),
    onSuccess: async () => {
      toast.success("Role updated");
      await queryClient.invalidateQueries({ queryKey: ["roles"] });
      await queryClient.invalidateQueries({ queryKey: ["roles", id] });
      await queryClient.invalidateQueries({ queryKey: ["roles", "all"] });
    },
    onError: () => toast.error("Failed to update role"),
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["delete-role"],
    mutationFn: (id: string) => OPERATIONS.remove(id),
    onSuccess: async () => {
      toast.success("Role deleted");
      await queryClient.invalidateQueries({ queryKey: ["roles"] });
      await queryClient.invalidateQueries({ queryKey: ["roles", "all"] });
    },
    onError: () => toast.error("Failed to delete role"),
  });
}
