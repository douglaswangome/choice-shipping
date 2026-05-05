import { Stack, Text } from '@mantine/core';
import dayjs from 'dayjs';
import { CalendarDotsIcon } from '@phosphor-icons/react';
import { DatePickerInput } from '@mantine/dates';

type Props = {
	date: string | null;
	setDate: (date: string | null) => Promise<void>;
}

export function DateFilter({ date, setDate }: Props) {
	return (
		<Stack gap={"xs"}>
			<Text c="dimmed" size={"sm"}>Date</Text>
			<DatePickerInput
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
		</Stack>
	);
}