import { useState, useEffect } from 'react';
import { Stack, Text, Input, Collapse } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';
import { CalendarIcon } from '@phosphor-icons/react';
import dayjs from 'dayjs';

type Props = {
  from: string | null;
  to: string | null;
  setCreatedAt: (from: string | null, to: string | null) => Promise<void>;
};

export function CreatedAtFilter({ from, to, setCreatedAt }: Props) {
  const [opened, { toggle, close }] = useDisclosure(false);

  const [localRange, setLocalRange] = useState<[Date | null, Date | null]>([
    from ? dayjs(from).toDate() : null,
    to ? dayjs(to).toDate() : null,
  ]);

  const [debouncedRange] = useDebouncedValue(localRange, 500);

  useEffect(() => {
    setLocalRange([
      from ? dayjs(from).toDate() : null,
      to ? dayjs(to).toDate() : null,
    ]);
  }, [from, to]);

  useEffect(() => {
    const [start, end] = debouncedRange;
    const fromStr = start ? dayjs(start).format('YYYY-MM-DD') : null;
    const toStr = end ? dayjs(end).format('YYYY-MM-DD') : null;

    if (fromStr !== from || toStr !== to) {
      setCreatedAt(fromStr, toStr);
    }
  }, [debouncedRange, from, to, setCreatedAt]);

  const displayFrom = localRange[0] ? dayjs(localRange[0]).format('YYYY-MM-DD') : null;
  const displayTo = localRange[1] ? dayjs(localRange[1]).format('YYYY-MM-DD') : null;

  const displayValue = displayFrom && displayTo
    ? `${displayFrom} → ${displayTo}`
    : displayFrom ? `${displayFrom} → ...`
      : displayTo ? `... → ${displayTo}`
        : '';

  return (
    <Stack gap={"xs"}>
      <Text c="dimmed" size="sm">Created At</Text>
      <Input
        placeholder={"YYYY-MM-DD → YYYY-MM-DD"}
        value={displayValue}
        onClick={toggle}
        readOnly
        leftSection={<CalendarIcon size={16} />}
        rightSectionPointerEvents="all"
        rightSection={
          localRange[0] || localRange[1] ? (
            <Input.ClearButton
              onClick={async (e) => {
                e.stopPropagation();
                setLocalRange([null, null]);
                await setCreatedAt(null, null);
                close();
              }}
            />
          ) : null
        }
      />
      <Collapse expanded={opened}>
        <DatePicker
          type={"range"}
          allowSingleDateInRange
          value={localRange}
          onChange={(value) => {
            const start = value[0] ? dayjs(value[0]).toDate() : null;
            const end = value[1] ? dayjs(value[1]).toDate() : null;
            setLocalRange([start, end]);

            if (start && end) {
              close();
            }
          }}
        />
      </Collapse>
    </Stack>
  );
}