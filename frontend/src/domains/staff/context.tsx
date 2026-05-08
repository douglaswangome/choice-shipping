import type {
  CustomContextProps,
  CustomContextType,
} from "@/shared/lib/context.ts";
import type { Staff } from "@/domains/staff/model.ts";
import { createContext, useContext, useMemo } from "react";
import { OPERATIONS, returnParams } from "@/domains/staff/operations.ts";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { emptyPaginatedResponse } from "@/shared/lib/paginatedResponse.ts";

type StaffContextType = CustomContextType<Staff>;

const StaffContext = createContext<StaffContextType | null>(null);

export function StaffProvider({ children, filters }: CustomContextProps) {
  const params = useMemo(() => returnParams(filters), [filters]);

  const query = useQuery({
    queryKey: ["staff", params],
    queryFn: async () => await OPERATIONS.list(params),
    enabled: true,
    placeholderData: keepPreviousData,
  });

  const queryAll = useQuery({
    queryKey: ["staff", "all"],
    queryFn: async () => await OPERATIONS.listAll(),
    staleTime: 1000 * 60 * 10,
  });

  const allStaff = useMemo(() => {
    return Array.isArray(queryAll.data) ? queryAll.data : [];
  }, [queryAll.data]);

  const staffMap = useMemo(() => {
    return allStaff.reduce(
      (acc, curr) => {
        acc[curr.id] = `${curr.name} (${curr.phone})`;
        return acc;
      },
      {} as Record<string, any>,
    );
  }, [allStaff]);

  const value: StaffContextType = {
    response: query.data || emptyPaginatedResponse<Staff>(),
    all: allStaff,
    map: staffMap,
    loading: query.isLoading || queryAll.isLoading,
    error: (query.error as Error) || (queryAll.error as Error) || null,
  };

  return (
    <StaffContext.Provider value={value}>{children}</StaffContext.Provider>
  );
}

export function useStaffContext() {
  const context = useContext(StaffContext);

  if (!context) {
    throw new Error("useStaffContext must be used within the StaffProvider");
  }

  return context;
}
