import { useState, useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import { datePresets } from '@/shared/lib/datePresets.ts';
import type { DateRange } from '@/domains/dashboard/operations.ts';

const DEFAULT_PRESET = datePresets.find((p) => p.label === 'This month')!;

function findPresetLabel(from: string, to: string): string {
	const match = datePresets.find((p) => p.value[0] === from && p.value[1] === to);
	return match?.label as string ?? 'Custom';
}

export function useDashboardRange(initialFrom?: string, initialTo?: string) {
	const startFrom = initialFrom || DEFAULT_PRESET.value[0]!;
	const startTo   = initialTo   || DEFAULT_PRESET.value[1]!;

	const [range, setRange] = useState<DateRange>({ from: startFrom, to: startTo });
	const [activePreset, setActivePreset] = useState<string>(
		initialFrom && initialTo
			? findPresetLabel(initialFrom, initialTo)
			: DEFAULT_PRESET.label as string,
	);
	const [pickerValue, setPickerValue] = useState<[Date | null, Date | null]>([
		dayjs(startFrom).toDate(),
		dayjs(startTo).toDate(),
	]);

	// Track what WE last applied so we don't react to our own URL writes
	const lastAppliedRef = useRef({ from: startFrom, to: startTo });

	useEffect(() => {
		if (!initialFrom || !initialTo) return;
		const { from: lastFrom, to: lastTo } = lastAppliedRef.current;
		// Only sync if the URL changed from something other than what we set
		if (initialFrom === lastFrom && initialTo === lastTo) return;

		lastAppliedRef.current = { from: initialFrom, to: initialTo };
		setRange({ from: initialFrom, to: initialTo });
		setPickerValue([dayjs(initialFrom).toDate(), dayjs(initialTo).toDate()]);
		setActivePreset(findPresetLabel(initialFrom, initialTo));
	}, [initialFrom, initialTo]);

	const applyPreset = (preset: typeof datePresets[number]) => {
		const [from, to] = preset.value as [string, string];
		lastAppliedRef.current = { from, to };    // mark as self-caused → blocks echo
		setActivePreset(preset.label as string);
		setRange({ from, to });
		setPickerValue([dayjs(from).toDate(), dayjs(to).toDate()]);
	};

	const applyCustom = (val: [Date | null, Date | null]) => {
		setPickerValue(val);
		if (val[0] && val[1]) {
			const from = dayjs(val[0]).format('YYYY-MM-DD');
			const to   = dayjs(val[1]).format('YYYY-MM-DD');
			lastAppliedRef.current = { from, to }; // mark as self-caused → blocks echo
			setActivePreset(findPresetLabel(from, to));
			setRange({ from, to });
		}
	};

	const reset = () => applyPreset(DEFAULT_PRESET);

	const rangeLabel = `${dayjs(range.from).format('DD MMM YYYY')} → ${dayjs(range.to).format('DD MMM YYYY')}`;

	return { range, activePreset, pickerValue, applyPreset, applyCustom, reset, rangeLabel };
}