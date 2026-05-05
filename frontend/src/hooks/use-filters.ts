import { type AnyRoute, useNavigate } from "@tanstack/react-router";
import { cleanEmptyParams } from "@/utils/cleanEmptyParams.ts";
import { useCallback, useMemo } from 'react';

export type BooleanOrNull = boolean | null;
export type TableFilterRecord = Record<string, string | number | string[] | BooleanOrNull | undefined>;

export function useFilters<T extends AnyRoute>(route: T) {
	const navigate = useNavigate();
	const filters = route.useSearch() as TableFilterRecord;

	const setFilters = useCallback(async (partialFilters: TableFilterRecord) => {
		await navigate({
			to: ".",
			search: (prev) => {
				const merged = cleanEmptyParams({
					...(prev as TableFilterRecord),
					...partialFilters,
				});
				return merged as any;
			}
		});
	}, [navigate]);

	const resetFilters = useCallback(async () => {
		await navigate({
			to: ".",
			search: {} as any
		});
	}, [navigate]);

	return useMemo(() => ({
		filters,
		setFilters,
		resetFilters
	}), [filters, setFilters, resetFilters]);
}