import { useMemo } from "react";

export function useCreatedAt(created_at: string) {
	return useMemo(() => {
		const [from, to] = created_at.split(",", 2);
		return { from: from || null, to: to || null };
	}, [created_at]);
}