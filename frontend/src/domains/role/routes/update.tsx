import { createRoute, useNavigate } from '@tanstack/react-router';
import { routes } from '@/domains/role/routes/index.tsx';
import { Stack, Title } from '@mantine/core';
import { Form } from '@/domains/role/components/Form.tsx';
import { useGetRoleByID, useUpdateRole } from '@/domains/role/mutations.ts';
import { LoadingContainer } from '@/components/LoadingContainer.tsx';
import { ErrorContainer } from '@/components/ErrorContainer.tsx';
import { useEffect, useState } from 'react';

export const updateRoute = createRoute({
	getParentRoute: () => routes,
	path: 'update/$id',
	component: Update,
});

export function Update() {
	const { id } = updateRoute.useParams();
	const navigate = useNavigate();
	const getRoleByID = useGetRoleByID(id);
	const updateRole = useUpdateRole(id);

	const [name, setName] = useState('');
	const [description, setDescription] = useState('');
	const [permissionIds, setPermissionIds] = useState<string[]>([]);

	useEffect(() => {
		if (getRoleByID.data) {
			setName(getRoleByID.data.name);
			setDescription(getRoleByID.data.description);
			setPermissionIds(getRoleByID.data.permissions.map((p) => p.id));
		}
	}, [getRoleByID.data]);

	if (getRoleByID.isLoading) {
		return <LoadingContainer message="Loading role..." />;
	}

	if (getRoleByID.isError) {
		return <ErrorContainer title="Failed to load role" />;
	}

	if (!getRoleByID.data) {
		return <ErrorContainer title="Role not found" />;
	}

	return (
		<Stack p="md">
			<Title order={3} fw={500}>
				Update Role
			</Title>
			<Form
				name={name}
				description={description}
				permission_ids={permissionIds}
				onNameChange={setName}
				onDescriptionChange={setDescription}
				onPermissionChange={setPermissionIds}
				submitLabel="Update Role"
				isSubmitting={updateRole.isPending}
				onCancel={() => navigate({ to: '/roles/view/$id', params: { id } })}
				onSubmit={() =>
					updateRole.mutate(
						{ name, description, permission_ids: permissionIds },
						{
							onSuccess: async () => {
								await navigate({ to: '/roles/view/$id', params: { id } });
							},
						},
					)
				}
			/>
		</Stack>
	);
}