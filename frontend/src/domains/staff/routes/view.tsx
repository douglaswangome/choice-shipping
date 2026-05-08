import { createRoute } from "@tanstack/react-router";
import { routes } from "@/domains/staff/routes/index.tsx";
import { useGetStaffByID } from "@/domains/staff/mutations.ts";
import { DomainView } from "@/components/DomainView.tsx";
import { ROCard } from "../components/ROCard.tsx";
import { OPERATIONS } from "@/domains/staff/operations.ts";

export const viewRoute = createRoute({
  getParentRoute: () => routes,
  path: "view/$id",
  component: View,
});

export function View() {
  const { id } = viewRoute.useParams();
  const getStaffByID = useGetStaffByID(id);

  return (
    <DomainView
      item={getStaffByID.data}
      name={"Staff"}
      isLoading={getStaffByID.isLoading}
      isError={getStaffByID.isError}
      renderTable={(staff) => <ROCard staff={staff} />}
      onExport={(ids, filters) => OPERATIONS.download(ids, filters, "")}
    />
  );
}
