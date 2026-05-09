import { api } from '@/shared/lib/api.ts';
import type { Manifest } from '@/domains/manifest/model.ts';
import type { DeliveryNoteResponse } from '@/domains/delivery_note/model.ts';
import type { PaginatedResponse } from '@/shared/lib/paginatedResponse.ts';

export type DateRange = {
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD
};

export async function fetchManifestStats(range: DateRange): Promise<PaginatedResponse<Manifest>> {
  const response = await api.get<{ manifests: PaginatedResponse<Manifest> }>('/manifests', {
    params: {
      created_at: `${range.from},${range.to}`,
      page: 1,
      size: 9999,
    },
  });
  return response.data.manifests;
}

export async function fetchDeliveryNoteStats(range: DateRange): Promise<PaginatedResponse<DeliveryNoteResponse>> {
  const response = await api.get<{ delivery_notes: PaginatedResponse<DeliveryNoteResponse> }>('/delivery_notes', {
    params: {
      created_at: `${range.from},${range.to}`,
      page: 1,
      size: 9999,
    },
  });
  return response.data.delivery_notes;
}
