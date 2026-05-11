import { useMemo } from 'react';
import type { MeResponse } from '@/domains/auth/model.ts';

export function useStaffMember(user: MeResponse | null, staff: Record<string, string>): {
	name: string,
	phone: string,
	avatar: string
} | null {
	return useMemo(() => {
		if (!user?.staff_id || !staff || !staff[user.staff_id]) {
			return null;
		}

		const rawString = staff[user.staff_id];
		const [namePart, phonePart] = rawString.split('(');

		const name = namePart?.trim() || "Unknown";
		const phone = phonePart?.replace(')', '')?.trim() || "";

		const nameWords = name.split(/\s+/);
		const firstInitial = nameWords[0]?.[0] || "";
		const secondInitial = nameWords[1]?.[0] || "";
		const avatar = (firstInitial + secondInitial).toUpperCase();

		return {
			name,
			phone,
			avatar,
		};
	}, [user?.staff_id, staff]);
}