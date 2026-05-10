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

function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}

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
    const staff = Array.isArray(queryAll.data) ? queryAll.data : [];
    return uniqueById(staff);
  }, [queryAll.data]);

  const response = useMemo(() => {
    const data = query.data || emptyPaginatedResponse<Staff>();
    return {
      ...data,
      content: uniqueById(data.content || []),
    };
  }, [query.data]);

  const staffMap = useMemo(() => {
    return allStaff.reduce(
      (acc, curr) => {
        acc[curr.id] = `${curr.name} (${curr.phone})`;
        return acc;
      },
      {} as Record<string, string>,
    );
  }, [allStaff]);

  const value: StaffContextType = {
    response,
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
