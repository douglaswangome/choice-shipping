import { BooleanFilter } from "@/components/CustomFilter/Boolean.tsx";
import type { BooleanOrNull } from "@/hooks/use-filters.ts";

type Props = {
  value: BooleanOrNull;
  setValue: (value: BooleanOrNull) => Promise<void>;
};

export function StaffFilter({ value, setValue }: Props) {
  return <BooleanFilter label={"Deleted"} value={value} setValue={setValue} />;
}
