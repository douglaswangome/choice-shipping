import dayjs from 'dayjs';
import type { DatePickerPreset } from '@mantine/dates';
import quarterOfYear from 'dayjs/plugin/quarterOfYear';

dayjs.extend(quarterOfYear);

export const datePresets: DatePickerPreset<"range">[] = [
	{ label: 'Today', value: [dayjs().format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')] },
	{
		label: 'Yesterday',
		value: [dayjs().subtract(1, 'day').format('YYYY-MM-DD'), dayjs().subtract(1, 'day').format('YYYY-MM-DD')]
	},
	{
		label: 'This week',
		value: [dayjs().startOf('week').format('YYYY-MM-DD'), dayjs().endOf('week').format('YYYY-MM-DD')]
	},
	{
		label: 'Last week',
		value: [dayjs().subtract(1, 'week').startOf('week').format('YYYY-MM-DD'), dayjs().subtract(1, 'week').endOf('week').format('YYYY-MM-DD')]
	},
	{
		label: 'This month',
		value: [dayjs().startOf('month').format('YYYY-MM-DD'), dayjs().endOf('month').format('YYYY-MM-DD')]
	},
	{
		label: 'Last month',
		value: [dayjs().subtract(1, 'month').startOf('month').format('YYYY-MM-DD'), dayjs().subtract(1, 'month').endOf('month').format('YYYY-MM-DD')]
	},
	{
		label: 'Q1 (Jan - Mar)',
		value: [dayjs().quarter(1).startOf('quarter').format('YYYY-MM-DD'), dayjs().quarter(1).endOf('quarter').format('YYYY-MM-DD')]
	},
	{
		label: 'Q2 (Apr - Jun)',
		value: [dayjs().quarter(2).startOf('quarter').format('YYYY-MM-DD'), dayjs().quarter(2).endOf('quarter').format('YYYY-MM-DD')]
	},
	{
		label: 'Q3 (Jul - Sep)',
		value: [dayjs().quarter(3).startOf('quarter').format('YYYY-MM-DD'), dayjs().quarter(3).endOf('quarter').format('YYYY-MM-DD')]
	},
	{
		label: 'Q4 (Oct - Dec)',
		value: [dayjs().quarter(4).startOf('quarter').format('YYYY-MM-DD'), dayjs().quarter(4).endOf('quarter').format('YYYY-MM-DD')]
	},
	{
		label: 'This year',
		value: [dayjs().startOf('year').format('YYYY-MM-DD'), dayjs().endOf('year').format('YYYY-MM-DD')]
	},
	{
		label: 'Last year',
		value: [dayjs().subtract(1, 'year').startOf('year').format('YYYY-MM-DD'), dayjs().subtract(1, 'year').endOf('year').format('YYYY-MM-DD')]
	},
]