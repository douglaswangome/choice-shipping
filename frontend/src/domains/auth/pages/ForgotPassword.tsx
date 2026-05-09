import { useRequestPasswordReset } from '@/domains/auth/mutations.ts';
import { useForm } from '@mantine/form';
import { CenterFlex } from '@/components/CenterFlex.tsx';
import { Anchor, Button, Paper, Text, Title } from '@mantine/core';
import { Link } from '@tanstack/react-router';
import { PhoneInput } from '@/components/PhoneInput.tsx';

export function ForgotPasswordPage() {
	const requestReset = useRequestPasswordReset();

	const form = useForm({
		initialValues: {
			phone: '',
		},
		validate: {
			phone: (value) => (value.trim() === '' ? 'Phone number is required' : null),
		},
		onSubmitPreventDefault: 'always',
	});

	async function handleSubmit(values: typeof form.values) {
		requestReset.mutate({ phone: values.phone });
	}

	return (
		<CenterFlex>
			<Title ta="center" order={2}>
				Forgot Password
			</Title>
			<Text c="dimmed" ta="center">
				Enter your registered phone number and we'll send you a reset code.
			</Text>
			<Paper withBorder shadow="sm" p="lg" mt="lg" radius="md" w="100%" maw={400}>
				<form onSubmit={form.onSubmit(handleSubmit)}>
					<PhoneInput
						label={"Phone number"}
						placeholder={"798782288"}
						withAsterisk
						key={form.key("phone")}
						{...form.getInputProps("phone")}
					/>
					<Button fullWidth mt="sm" type="submit" loading={requestReset.isPending}>
						Send Reset Code
					</Button>
				</form>
			</Paper>
			<Text c="dimmed" size="sm" mt="md">
				Remember your password?{' '}
				<Anchor component={Link} to={"/auth/login"}>
					Log in
				</Anchor>
			</Text>
		</CenterFlex>
	);
}