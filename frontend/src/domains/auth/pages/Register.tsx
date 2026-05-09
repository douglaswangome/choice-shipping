import { useRoleContext } from '@/domains/role/context.tsx';
import { isNotEmpty, useForm } from '@mantine/form';
import { useMemo } from 'react';
import { toOptions } from '@/utils/toOptions.ts';
import type { RegisterRequest } from '@/domains/auth/model.ts';
import { useRegister } from '@/domains/auth/mutations.ts';
import { CenterFlex } from '@/components/CenterFlex.tsx';
import { Button, Paper, Select, TextInput, Title } from '@mantine/core';
import { PhoneInput } from '@/components/PhoneInput.tsx';


export function RegisterPage() {
	const register = useRegister();
	const {map: roles, loading: rolesLoading} = useRoleContext();

	const options = useMemo(() => {
		return toOptions(
			roles,
			{
				value: "id",
				format: val => `${val.name} (${val.permissions.length} permissions)`,
			}
		);
	}, [roles]);

	const form = useForm<RegisterRequest>({
		initialValues: {
			name: "",
			phone: "",
			username: "",
			role_id: "",
		},
		validate: {
			name: isNotEmpty("Name is required"),
			phone: isNotEmpty("Phone number is required"),
			username: isNotEmpty("Username is required"),
			role_id: isNotEmpty("Role is required"),
		},
		onSubmitPreventDefault: 'always',
	});
	form.watch("name", ({ value }) => {
		const parts = value.trim().split(" ");
		const lastname = parts[parts.length - 1] || "";

		form.setFieldValue("username", lastname.toLowerCase());
	});

	async function handleSubmit(values: RegisterRequest) {
		register.mutate(values, {
			onSettled: () => form.reset(),
		})
	}

	return (
		<CenterFlex>
			<Title ta={"center"} order={2}>
				Register a new staff
			</Title>

			<Paper withBorder shadow={"sm"} p={"lg"} mt={"lg"} radius={"md"} w={"100%"} maw={400}>
				<form onSubmit={form.onSubmit(handleSubmit)}>
					<TextInput
						label={"Name"}
						placeholder={"John Doe"}
						withAsterisk
						key={form.key("name")}
						{...form.getInputProps("name")}
					/>
					<PhoneInput
						label={"Phone number"}
						placeholder={"798782288"}
						withAsterisk
						key={form.key("phone")}
						{...form.getInputProps("phone")}
					/>
					<TextInput
						label={"Username"}
						placeholder={"j.doe"}
						withAsterisk
						key={form.key("username")}
						{...form.getInputProps("username")}
					/>
					<Select
						label={"Role"}
						placeholder={"Select a role"}
						withAsterisk
						key={form.key("role_id")}
						{...form.getInputProps("role_id")}
						data={options}
						disabled={rolesLoading}
					/>
					<Button fullWidth mt={"sm"} type={"submit"} loading={register.isPending}>
						Sign Up
					</Button>
				</form>
			</Paper>
		</CenterFlex>
	)
}