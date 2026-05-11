import { createRoute, useNavigate } from '@tanstack/react-router';
import { routes } from '@/domains/role/routes/index.tsx';
import { Stack, Title } from '@mantine/core';
import { Form } from '@/domains/role/components/Form.tsx';
import { useCreateRole } from '@/domains/role/mutations.ts';
import { CenterFlex } from '@/components/CenterFlex.tsx';
import { useState } from 'react';

export const addRoute = createRoute({
	getParentRoute: () => routes,
	path: 'add',
	component: Add,
});

export function Add() {
	const navigate = useNavigate();
	const createRole = useCreateRole();

	const [name, setName] = useState('');
	const [description, setDescription] = useState('');
	const [permissionIds, setPermissionIds] = useState<string[]>([]);

	return (
		<CenterFlex>
			<Stack p="md">
				<Title order={3} fw={500}>
					Add Role
				</Title>
				<Form
					name={name}
					description={description}
					permission_ids={permissionIds}
					onNameChange={setName}
					onDescriptionChange={setDescription}
					onPermissionChange={setPermissionIds}
					submitLabel="Create Role"
					isSubmitting={createRole.isPending}
					onCancel={() => navigate({ to: '/roles' })}
					onSubmit={() =>
						createRole.mutate(
							{ name, description, permission_ids: permissionIds },
							{
								onSuccess: async (created) => {
									await navigate({ to: '/roles/view/$id', params: { id: created.id } });
								},
							},
						)
					}
				/>
			</Stack>
		</CenterFlex>
	);
}