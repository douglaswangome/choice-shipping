import type {
  CreateStaffRequest,
  Staff,
  UpdateStaffRequest,
} from "@/domains/staff/model.ts";
import { api } from "@/shared/lib/api.ts";
import type { PaginatedResponse } from "@/shared/lib/paginatedResponse.ts";
import dayjs from "dayjs";
import { returnParams as rp } from "@/shared/lib/returnParams.ts";

export function returnParams(filters: Record<string, any> = {}) {
  return {
    ...rp(filters),
    ...(filters.is_deleted !== undefined && filters.is_deleted !== null
      ? { is_deleted: filters.is_deleted }
      : {}),
  };
}

export const OPERATIONS = {
  getByID: async function (id: string): Promise<Staff> {
    const response = await api.get<{ staff: Staff }>(`/staff/${id}`);
    return response.data.staff;
  },
  list: async function (
    filters: Record<string, any> = {},
  ): Promise<PaginatedResponse<Staff>> {
    const response = await api.get<{ staff: PaginatedResponse<Staff> }>(
      "/staff",
      {
        params: returnParams(filters),
      },
    );
    return response.data.staff;
  },
  listAll: async function (): Promise<Staff[]> {
    const response = await api.get<{ staff: Staff[] }>("/staff/all");
    return response.data.staff;
  },
  create: async function (payload: CreateStaffRequest): Promise<Staff> {
    const response = await api.post<{ staff: Staff }>("/staff", payload);
    return response.data.staff;
  },
  update: async function (
    id: string,
    payload: UpdateStaffRequest,
  ): Promise<Staff> {
    const response = await api.put<{ staff: Staff }>(`/staff/${id}`, payload);
    return response.data.staff;
  },
  remove: async function (id: string): Promise<void> {
    await api.delete(`/staff/${id}`);
  },
  download: async function (
    ids: string[] = [],
    filters: Record<string, any> = {},
    subtitle: string,
  ) {
    const response = await api.post(
      "/staff/export",
      { ids, subtitle },
      {
        params: returnParams(filters),
        responseType: "blob",
      },
    );

    const url = URL.createObjectURL(new Blob([response.data]));
    const a = document.createElement("a");
    a.href = url;
    a.download = `staff_report_${dayjs().format("YYYYMMDDHHmmss")}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
