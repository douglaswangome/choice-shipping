import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { OPERATIONS } from '@/domains/auth/operations.ts';
import type { MeResponse } from '@/domains/auth/model.ts';

type AuthContextType = {
	user: MeResponse | null;
	isLoading: boolean;
	error: Error | null;
	isAuthenticated: boolean;
	refetch: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const query = useQuery({
		queryKey: ['me'],
		queryFn: OPERATIONS.me,
		retry: false, // Don't retry on 401 Unauthorized
		staleTime: 1000 * 60 * 5, // Cache for 5 minutes
	});

	const value: AuthContextType = useMemo(() => ({
		user: query.data || null,
		isLoading: query.isLoading,
		error: query.error as Error | null,
		isAuthenticated: !!query.data,
		refetch: query.refetch,
	}), [query.data, query.isLoading, query.error, query.refetch]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error('useAuthContext must be used within the AuthProvider');
	}

	return context;
}
