import { Collapse, Input, Stack, Text } from '@mantine/core';
import dayjs from 'dayjs';
import { useDisclosure } from '@mantine/hooks';
import { CalendarIcon } from '@phosphor-icons/react';
import { DatePicker } from '@mantine/dates';

type Props = {
	date: string | null;
	setDate: (date: string | null) => Promise<void>;
}

export function DateFilter({ date, setDate }: Props) {
	const [opened, { toggle, close }] = useDisclosure(false);

	return (
		<Stack gap={"xs"}>
			<Text c="dimmed" size={"sm"}>Date</Text>
			<Input
				placeholder={"YYYY-MM-DD"}
				value={dayjs(date).format('YYYY-MM-DD')}
				onClick={toggle}
				readOnly
				leftSection={<CalendarIcon size={16} />}
				rightSectionPointerEvents={"all"}
				rightSection={
					date ? (
						<Input.ClearButton
							onClick={async (e) => {
								e.stopPropagation();
								await setDate(null);
								close();
							}}
						/>
					) : null
				}
			/>
			<Collapse expanded={opened}>
				<DatePicker
					value={date ? dayjs(date).toDate() : null}
					onChange={async (d) => {
						const dateStr = d ? dayjs(d).format('YYYY-MM-DD') : null;
						await setDate(dateStr);
						close();
					}}
				/>
			</Collapse>
		</Stack>
	);
}