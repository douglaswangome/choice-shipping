import type { Staff } from '@/domains/staff/model.ts';
import { Card, Checkbox } from '@mantine/core';
import { Field } from '@/components/CustomTable/ROField.tsx';

type Props = {
  staff: Staff;
};

export function ROCard({ staff }: Props) {
  return (
    <Card withBorder radius="md" p="lg">
      <Field label={"Name"} value={staff.name} />
      <Field label={"Phone"} value={staff.phone} />
      <Field label={"Deleted"} value={ <Checkbox checked={staff.is_deleted}/>} />
    </Card>
  );
}