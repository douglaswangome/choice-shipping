import {
	Anchor,
	Button,
	Group,
	Paper,
	PasswordInput, SegmentedControl,
	TextInput,
	Title,
} from '@mantine/core';
import { CenterFlex } from '@/components/CenterFlex.tsx';
import { isNotEmpty, useForm } from '@mantine/form';
import type { LoginRequest } from '@/domains/auth/model.ts';
import { useLogin } from '@/domains/auth/mutations.ts';
import { validatePassword } from '@/shared/lib/validatePassword.ts';
import { useState } from 'react';
import { PhoneInput } from '@/components/PhoneInput.tsx';
import { Link } from '@tanstack/react-router';

export function LoginPage() {
	const login = useLogin();

	const [firstInput, setFirstInput] = useState<'phone' | 'text'>('text');

	const form = useForm<LoginRequest>({
		initialValues: {
			login: '',
			password: '',
		},
		validate: {
			login: isNotEmpty('Login is required'),
			password: (value) => validatePassword(value),
		},
		onSubmitPreventDefault: 'always',
	});

	async function handleSubmit(values: LoginRequest) {
		login.mutate(values, {
			onSettled: () => form.reset(),
		});
	}

	return (
		<CenterFlex>
			<Title ta={"center"} order={2}>
				Welcome back!
			</Title>

			<Paper withBorder shadow="sm" p={"lg"} mt={"lg"} radius="md" w={"100%"} maw={400}>
				<form onSubmit={form.onSubmit(handleSubmit)}>
					<SegmentedControl
						data={[
							{ label: 'Username', value: 'text' },
							{ label: 'Phone', value: 'phone' },
						]}
						fullWidth mb={"md"}
						onChange={(value) => setFirstInput(value as 'phone' | 'text')}
					/>

					{firstInput === 'text' ? (
						<TextInput
							label={"Username"}
							placeholder={"username"}
							withAsterisk
							key={form.key("login")}
							{...form.getInputProps("login")}
						/>
					) : (
						<PhoneInput
							label={"Phone"}
							placeholder={"712345678"}
							withAsterisk
							key={form.key("login")}
							{...form.getInputProps("login")}
						/>
						)}
					<PasswordInput
						label={"Password"}
						placeholder={"********"}
						withAsterisk
						key={form.key("password")}
						{...form.getInputProps("password")}
						mt={"xs"}
					/>
					<Group justify={"flex-end"} mt={"md"}>
						<Anchor component={Link} size={"sm"} to={"/auth/forgot-password"}>
							Forgot password?
						</Anchor>
					</Group>
					<Button fullWidth mt={"sm"} type={"submit"} loading={login.isPending}>
						Sign in
					</Button>
				</form>
			</Paper>
		</CenterFlex>
	);
}