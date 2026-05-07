import type {
  CustomContextProps,
  CustomContextType,
} from "@/shared/lib/context.ts";
import type { DeliveryNoteResponse } from "@/domains/delivery_note/model.ts";
import { createContext, useContext, useMemo } from "react";
import {
  OPERATIONS,
  returnParams,
} from "@/domains/delivery_note/operations.ts";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { emptyPaginatedResponse } from "@/shared/lib/paginatedResponse.ts";

type DeliveryNoteContextType = CustomContextType<DeliveryNoteResponse>;

const DeliveryNoteContext = createContext<DeliveryNoteContextType | null>(null);

export function DeliveryNoteProvider({ children, filters}: CustomContextProps) {
  const params = useMemo(() => returnParams(filters), [filters]);

  const query = useQuery({
    queryKey: ["delivery_notes", params],
    queryFn: async () => await OPERATIONS.list(params),
    enabled: true, // TODO: This should change come authentication time
    placeholderData: keepPreviousData,
  });

  const value: DeliveryNoteContextType = {
    response: query.data || emptyPaginatedResponse<DeliveryNoteResponse>(),
    all: [],
    map: {},
    loading: query.isLoading,
    error: query.error,
  };

  return (
    <DeliveryNoteContext.Provider value={value}>
      {children}
    </DeliveryNoteContext.Provider>
  );
}

export function useDeliveryNoteContext() {
  const context = useContext(DeliveryNoteContext);

  if (!context) {
    throw new Error(
      "useDeliveryNoteContext must be used within the DeliveryNoteProvider",
    );
  }

  return context;
}
