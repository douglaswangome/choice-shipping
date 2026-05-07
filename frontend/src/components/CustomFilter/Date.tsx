import dayjs from 'dayjs';
import { CalendarDotsIcon } from '@phosphor-icons/react';
import { DatePickerInput } from '@mantine/dates';

type Props = {
	label: string;
	date: string | null;
	setDate: (date: string | null) => Promise<void>;
}

export function DateFilter({ label, date, setDate }: Props) {
	return (
		<DatePickerInput
			label={label}
			clearable
			placeholder={dayjs().format("YYYY-MM-DD")}
			leftSection={<CalendarDotsIcon size={16} />}
			valueFormat={"YYYY-MM-DD"}
			value={date ? dayjs(date).toDate() : null}
			onChange={async (d) => {
				await setDate(d ? dayjs(d).format("YYYY-MM-DD") : null);

			}}
			popoverProps={{ withinPortal: false, trapFocus: false, returnFocus: false }}
		/>
	);
}