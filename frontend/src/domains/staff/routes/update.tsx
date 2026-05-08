import { createRoute, useNavigate } from "@tanstack/react-router";
import { routes } from "@/domains/staff/routes/index.tsx";
import { Stack, Title } from "@mantine/core";
import { Form } from "@/domains/staff/components/Form.tsx";
import { useGetStaffByID, useUpdateStaff } from "@/domains/staff/mutations.ts";
import { LoadingContainer } from "@/components/LoadingContainer.tsx";
import { ErrorContainer } from "@/components/ErrorContainer.tsx";

export const updateRoute = createRoute({
  getParentRoute: () => routes,
  path: "update/$id",
  component: Update,
});

export function Update() {
  const { id } = updateRoute.useParams();
  const navigate = useNavigate();
  const getStaffByID = useGetStaffByID(id);
  const updateStaff = useUpdateStaff(id);

  if (getStaffByID.isLoading) {
    return <LoadingContainer message="Loading staff..." />;
  }

  if (getStaffByID.isError) {
    return <ErrorContainer title="Failed to load staff" />;
  }

  if (!getStaffByID.data) {
    return <ErrorContainer title="Staff not found" />;
  }

  const staff = getStaffByID.data;

  return (
    <Stack p="md">
      <Title order={3} fw={500}>
        Update Staff
      </Title>
      <Form
        initialValues={{ name: staff.name, phone: staff.phone }}
        submitLabel="Update Staff"
        isSubmitting={updateStaff.isPending}
        onCancel={() => navigate({ to: "/staff/view/$id", params: { id } })}
        onSubmit={(values) =>
          updateStaff.mutate(values, {
            onSuccess: () => {
              navigate({ to: "/staff/view/$id", params: { id } });
            },
          })
        }
      />
    </Stack>
  );
}
