import { useState } from 'react';
import dayjs from 'dayjs';
import { datePresets } from '@/shared/lib/datePresets.ts';
import type { DateRange } from '@/domains/dashboard/operations.ts';

const DEFAULT_PRESET = datePresets.find((p) => p.label === 'This month')!;

export function useDashboardRange() {
	const [range, setRange] = useState<DateRange>({
		from: DEFAULT_PRESET.value[0]!,
		to: DEFAULT_PRESET.value[1]!,
	});

	const [activePreset, setActivePreset] = useState<string>(DEFAULT_PRESET.label as string);

	const [pickerValue, setPickerValue] = useState<[Date | null, Date | null]>([
		dayjs(DEFAULT_PRESET.value[0]).toDate(),
		dayjs(DEFAULT_PRESET.value[1]).toDate(),
	]);

	const applyPreset = (preset: typeof datePresets[number]) => {
		const [from, to] = preset.value;
		setActivePreset(preset.label as string);
		setRange({ from: from!, to: to! });
		setPickerValue([dayjs(from).toDate(), dayjs(to).toDate()]);
	};

	const applyCustom = (val: [Date | null, Date | null]) => {
		setPickerValue(val);
		if (val[0] && val[1]) {
			setActivePreset('Custom');
			setRange({
				from: dayjs(val[0]).format('YYYY-MM-DD'),
				to: dayjs(val[1]).format('YYYY-MM-DD'),
			});
		}
	};

	const reset = () => applyPreset(DEFAULT_PRESET);

	const rangeLabel = `${dayjs(range.from).format('DD MMM YYYY')} → ${dayjs(range.to).format('DD MMM YYYY')}`;

	return {
		range,
		activePreset,
		pickerValue,
		applyPreset,
		applyCustom,
		reset,
		rangeLabel,
	};
}