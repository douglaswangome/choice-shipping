import type {
  CreateDeliveryNoteRequest,
  DeliveryNoteResponse,
} from "@/domains/delivery_note/model.ts";
import { api } from "@/shared/lib/api.ts";
import type { PaginatedResponse } from "@/shared/lib/paginatedResponse.ts";
import dayjs from "dayjs";
import { returnParams as rp } from "@/shared/lib/returnParams.ts";

export function returnParams(filters: Record<string, any> = {}) {
  return {
    ...rp(filters),
    ...(filters.manifest_id ? { manifest_id: filters.manifest_id } : {}),
    ...(filters.manifest_item_id
      ? { manifest_item_id: filters.manifest_item_id }
      : {}),
  };
}

export const OPERATIONS = {
  create: async (
    payload: CreateDeliveryNoteRequest,
  ): Promise<DeliveryNoteResponse> => {
    const response = await api.post<{ delivery_note: DeliveryNoteResponse }>(
      "/delivery_notes",
      payload,
    );
    return response.data.delivery_note;
  },

  getByID: async (id: string): Promise<DeliveryNoteResponse> => {
    const response = await api.get<{ delivery_note: DeliveryNoteResponse }>(
      `/delivery_notes/${id}`,
    );
    return response.data.delivery_note;
  },

  list: async (
    filters: Record<string, any> = {},
  ): Promise<PaginatedResponse<DeliveryNoteResponse>> => {
    const response = await api.get<{
      delivery_notes: PaginatedResponse<DeliveryNoteResponse>;
    }>("/delivery_notes", {
      params: returnParams(filters),
    });
    return response.data.delivery_notes;
  },

  download: async (
    ids: string[] = [],
    filters: Record<string, any> = {},
    subtitle: string,
  ) => {
    const response = await api.post(
      "/delivery_notes/export",
      { ids, subtitle },
      {
        params: returnParams(filters),
        responseType: "blob",
      },
    );

    const url = URL.createObjectURL(new Blob([response.data]));
    const a = document.createElement("a");
    a.href = url;
    a.download = `delivery_notes_report_${dayjs().format("YYYYMMDDHHmmss")}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/delivery_notes/${id}`);
  },
};
