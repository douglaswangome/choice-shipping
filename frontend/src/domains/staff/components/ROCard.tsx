import type { Staff } from '@/domains/staff/model.ts';
import { Avatar, Card, Checkbox, Group, Stack, Text } from '@mantine/core';
import { Field } from '@/components/CustomTable/ROField.tsx';

type Props = {
  staff: Staff;
};

export function ROCard({ staff }: Props) {
  const nameParts = staff.name.trim().split(/\s+/).filter(Boolean);
  const initials =
    nameParts.length === 0
      ? '??'
      : nameParts.length === 1
      ? nameParts[0].slice(0, 2).toUpperCase()
      : `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();
  const avatarColors = [
    'blue',
    'cyan',
    'grape',
    'indigo',
    'lime',
    'orange',
    'pink',
    'teal',
    'violet',
  ] as const;
  const colorIndex =
    staff.name
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0) % avatarColors.length;

  return (
    <Card withBorder radius="md" p="lg">
      <Stack gap="sm">
        <Group wrap="nowrap" gap="sm">
          <Avatar radius="xl" color={avatarColors[colorIndex]}>
            {initials}
          </Avatar>
          <div>
            <Text size="sm" fw={600}>
              {staff.name}
            </Text>
            <Text size="xs" c="dimmed">
              {staff.phone}
            </Text>
          </div>
        </Group>
        <Field
          label="Deleted"
          value={<Checkbox checked={staff.is_deleted} disabled />}
        />
      </Stack>
    </Card>
  );
}