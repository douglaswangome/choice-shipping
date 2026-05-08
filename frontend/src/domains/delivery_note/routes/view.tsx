import { createRoute } from "@tanstack/react-router";
import { routes } from "@/domains/delivery_note/routes/index.tsx";
import { useGetDeliveryNoteByID } from "@/domains/delivery_note/mutations.ts";
import { DomainView } from "@/components/DomainView.tsx";
import { ROTable } from "@/domains/delivery_note/components/ROTable.tsx";
import { OPERATIONS } from "@/domains/delivery_note/operations.ts";

export const viewRoute = createRoute({
  getParentRoute: () => routes,
  path: "view/$id",
  component: View,
});

export function View() {
  const { id } = viewRoute.useParams();
  const getDeliveryNoteByID = useGetDeliveryNoteByID(id);

  return (
    <DomainView
      item={getDeliveryNoteByID.data}
      name={"Delivery Note"}
      isLoading={getDeliveryNoteByID.isLoading}
      isError={getDeliveryNoteByID.isError}
      renderTable={(note) => <ROTable deliveryNote={note} />}
      onExport={(ids, filters) => OPERATIONS.download(ids, filters, "")}
    />
  );
}
