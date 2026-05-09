import type {
  CustomContextProps,
  CustomContextType,
} from "@/shared/lib/context.ts";
import type { Role } from "@/domains/role/model.ts";
import { createContext, useContext, useMemo } from "react";
import { OPERATIONS, returnParams } from "@/domains/role/operations.ts";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { emptyPaginatedResponse } from "@/shared/lib/paginatedResponse.ts";

type RoleContextType = CustomContextType<Role>;

const RoleContext = createContext<RoleContextType | null>(null);

export function RoleProvider({ children, filters }: CustomContextProps) {
  const params = useMemo(() => returnParams(filters), [filters]);

  const query = useQuery({
    queryKey: ["roles", params],
    queryFn: async () => await OPERATIONS.list(params),
    enabled: true,
    placeholderData: keepPreviousData,
  });

  const queryAll = useQuery({
    queryKey: ["roles", "all"],
    queryFn: async () => await OPERATIONS.listAll(),
    staleTime: 1000 * 60 * 10,
  });

  const allRoles = useMemo(() => {
    return Array.isArray(queryAll.data) ? queryAll.data : [];
  }, [queryAll.data]);

  const rolesMap = useMemo(() => {
    return allRoles.reduce(
      (acc, curr) => {
        acc[curr.id] = {
          name: curr.name,
          permissions: curr.permissions,
        };
        return acc;
      },
      {} as Record<string, any>,
    );
  }, [allRoles]);

  const value: RoleContextType = {
    response: query.data || emptyPaginatedResponse<Role>(),
    all: allRoles,
    map: rolesMap,
    loading: query.isLoading || queryAll.isLoading,
    error: (query.error as Error) || (queryAll.error as Error) || null,
  };

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRoleContext() {
  const context = useContext(RoleContext);

  if (!context) {
    throw new Error("useRoleContext must be used within the RoleProvider");
  }

  return context;
}
