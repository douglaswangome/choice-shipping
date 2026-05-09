import { DatePickerInput } from '@mantine/dates';
import { CalendarIcon } from '@phosphor-icons/react';
import dayjs from 'dayjs';
import { datePresets } from '@/shared/lib/datePresets.ts';

type Props = {
  label?: string | null;
  from: string | null;
  to: string | null;
  setCreatedAt: (from: string | null, to: string | null) => Promise<void>;
};

export function CreatedAtFilter({ label = "Created At", from, to, setCreatedAt }: Props) {
  return (
    <DatePickerInput
      label={label}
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
      presets={datePresets}
    />
  );
}