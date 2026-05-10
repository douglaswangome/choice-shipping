import { createRoute, useNavigate } from '@tanstack/react-router';
import { routes } from '@/domains/staff/routes/index.tsx';
import { Stack, Title } from '@mantine/core';
import { Form } from '@/domains/staff/components/Form.tsx';
import { useCreateStaff } from '@/domains/staff/mutations.ts';
import { CenterFlex } from '@/components/CenterFlex.tsx';

export const addRoute = createRoute({
	getParentRoute: () => routes,
	path: "add",
	component: Add,
});

export function Add() {
	const navigate = useNavigate();
	const createStaff = useCreateStaff();

	return (
		<CenterFlex>
			<Stack p="md">
			<Title order={3} fw={500}>
				Register Staff
			</Title>
			<Form
				initialValues={{ name: "", phone: "" }}
				submitLabel="Create Staff"
				isSubmitting={createStaff.isPending}
				onCancel={() => navigate({ to: "/staff" })}
				onSubmit={(values) =>
					createStaff.mutate(values, {
						onSuccess: async (created) => {
							await navigate({ to: "/staff/view/$id", params: { id: created.id } });
						},
					})
				}
			/>
		</Stack>
		</CenterFlex>
	);
}
