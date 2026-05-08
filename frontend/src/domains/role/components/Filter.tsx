import { CreatedAtFilter } from "@/components/CustomFilter/CreatedAt.tsx";

type Props = {
  from: string | null;
  to: string | null;
  setCreatedAt: (from: string | null, to: string | null) => Promise<void>;
};

export function RoleFilter({ from, to, setCreatedAt }: Props) {
  return <CreatedAtFilter from={from} to={to} setCreatedAt={setCreatedAt} />;
}
