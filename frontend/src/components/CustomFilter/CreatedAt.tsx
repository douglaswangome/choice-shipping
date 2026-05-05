import { Stack, Text } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { CalendarIcon } from '@phosphor-icons/react';
import dayjs from 'dayjs';

type Props = {
  from: string | null;
  to: string | null;
  setCreatedAt: (from: string | null, to: string | null) => Promise<void>;
};

export function CreatedAtFilter({ from, to, setCreatedAt }: Props) {
  return (
    <Stack gap={"xs"}>
      <Text c="dimmed" size="sm">Created At</Text>
      <DatePickerInput
        clearable
        type={"range"}
        allowSingleDateInRange
        placeholder={"YYYY-MM-DD → YYYY-MM-DD"}
        valueFormat={"YYYY-MM-DD"}
        leftSection={<CalendarIcon size={16} />}
        value={[ from ? dayjs(from).toDate() : null, to ? dayjs(to).toDate() : null ]}
        onChange={async (value) => {
          const from = value[0] ? dayjs(value[0]).format('YYYY-MM-DD') : null;
          const to = value[1] ? dayjs(value[1]).format('YYYY-MM-DD') : null;
          await setCreatedAt(from, to);
        }}
        popoverProps={{ withinPortal: false, trapFocus: false, returnFocus: false }}
        presets={[
          { label: 'Today', value: [dayjs().format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')] },
          { label: 'Yesterday', value: [dayjs().subtract(1, 'day').format('YYYY-MM-DD'), dayjs().subtract(1, 'day').format('YYYY-MM-DD')] },
          { label: 'This week', value: [dayjs().startOf('week').format('YYYY-MM-DD'), dayjs().endOf('week').format('YYYY-MM-DD')] },
          { label: 'Last week', value: [dayjs().subtract(1, 'week').startOf('week').format('YYYY-MM-DD'), dayjs().subtract(1, 'week').endOf('week').format('YYYY-MM-DD')] },
          { label: 'This month', value: [dayjs().startOf('month').format('YYYY-MM-DD'), dayjs().endOf('month').format('YYYY-MM-DD')] },
          { label: 'Last month', value: [dayjs().subtract(1, 'month').startOf('month').format('YYYY-MM-DD'), dayjs().subtract(1, 'month').endOf('month').format('YYYY-MM-DD')] },
          { label: 'This year', value: [dayjs().startOf('year').format('YYYY-MM-DD'), dayjs().endOf('year').format('YYYY-MM-DD')] },
          { label: 'Last year', value: [dayjs().subtract(1, 'year').startOf('year').format('YYYY-MM-DD'), dayjs().subtract(1, 'year').endOf('year').format('YYYY-MM-DD')] },
        ]}
      />
    </Stack>
  );
}