import { useStaffContext } from "@/domains/staff/context.tsx";
import { useNavigate } from "@tanstack/react-router";
import { useTable } from "@/hooks/use-table.ts";
import { routes } from "@/domains/staff/routes/index.tsx";
import type { Staff } from "@/domains/staff/model.ts";
import { getColumns } from "@/domains/staff/components/getColumns.tsx";
import { HomePage } from "@/components/HomePage.tsx";
import { OPERATIONS } from "@/domains/staff/operations.ts";
import { StaffFilter } from "@/domains/staff/components/Filter.tsx";
import { buildSubtitle } from "@/utils/buildSubtitle.ts";
import { useMemo, useState } from "react";
import { Button, Menu } from "@mantine/core";
import { PencilSimpleIcon, PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { DeleteModal } from "@/domains/staff/components/DeleteModal.tsx";
import { useDeleteStaff } from "@/domains/staff/mutations.ts";

export function Home() {
  const { response, loading } = useStaffContext();
  const navigate = useNavigate();
  const deleteStaff = useDeleteStaff();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<Staff | null>(null);

  const { table, state, setPage, setSize, setSearch, setIsDeleted } = useTable<
    typeof routes,
    Staff
  >({
    route: routes,
    data: response,
    columns: getColumns({
      onView: async (staff) =>
        await navigate({ to: "/staff/view/$id", params: { id: staff.id } }),
      menuActions: (staff) => (
        <>
          <Menu.Item
            leftSection={<PencilSimpleIcon size={16} />}
            onClick={() =>
              navigate({ to: "/staff/update/$id", params: { id: staff.id } })
            }
          >
            Edit Staff
          </Menu.Item>
          <Menu.Item
            color="red"
            leftSection={<TrashIcon size={16} />}
            onClick={() => {
              setSelected(staff);
              setDeleteOpen(true);
            }}
          >
            Delete Staff
          </Menu.Item>
        </>
      ),
    }),
  });

  const subtitleBase = "List of staff in the system";
  const subtitle = useMemo(() => {
    return buildSubtitle(subtitleBase, [
      {
        label: "Deleted",
        ids: state.is_deleted === null ? undefined : String(state.is_deleted),
        map: { true: "Yes", false: "No" },
      },
    ]);
  }, [state.is_deleted]);

  return (
    <>
      <HomePage<Staff, typeof routes>
        info={{
          title: "Staff",
          description: "List of staff in the system",
        }}
        subtitle={subtitle}
        table={table}
        bottom={{
          state,
          setPage,
          setSize,
          pages: response.total.pages,
          items: response.total.items,
        }}
        loading={loading}
        search={{ q: state.q, handleSearch: setSearch }}
        filters={{
          value: { is_deleted: state.is_deleted },
          children: (
            <StaffFilter value={state.is_deleted} setValue={setIsDeleted} />
          ),
        }}
        onExport={(ids, filters) => OPERATIONS.download(ids, filters, subtitle)}
        routes={routes}
        addButton={
          <Button
            leftSection={<PlusIcon size={16} />}
            onClick={() => navigate({ to: "/auth/register" })}
          >
            Add Staff
          </Button>
        }
      />
      <DeleteModal
        opened={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setSelected(null);
        }}
        onConfirm={() => {
          if (!selected) return;
          deleteStaff.mutate(selected.id, {
            onSuccess: () => {
              setDeleteOpen(false);
              setSelected(null);
            },
          });
        }}
        loading={deleteStaff.isPending}
        staffName={selected?.name}
      />
    </>
  );
}
