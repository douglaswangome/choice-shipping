import type { PaginatedResponse } from "@/shared/lib/paginatedResponse.ts";
import type { ReactNode } from 'react';

export type CustomContextType<T> = {
	response: PaginatedResponse<T>;
	all: T[];
	map: Record<string, any>;
	loading: boolean;
	error: Error | null;
}

export type CustomContextProps = {
	children: ReactNode;
	filters: Record<string, any>;
}