import { useResetPassword } from '@/domains/auth/mutations.ts';
import { useForm } from '@mantine/form';
import { validatePassword } from '@/shared/lib/validatePassword.ts';
import { CenterFlex } from '@/components/CenterFlex.tsx';
import { Button, Paper, PasswordInput, Text, Title } from '@mantine/core';
import { useSearch } from '@tanstack/react-router';

export function ResetPasswordPage() {
	const { phone } = useSearch({ from: '/auth/reset-password' });
	const resetPassword = useResetPassword();

	const form = useForm({
		initialValues: {
			new_password: '',
			confirm_password: '',
		},
		validate: {
			new_password: (value) => validatePassword(value),
			confirm_password: (value, values) => {
				const error = validatePassword(value);
				if (error) return error;
				if (value !== values.new_password) return 'Passwords do not match';
				return null;
			},
		},
		onSubmitPreventDefault: 'always',
	});

	async function handleSubmit(values: typeof form.values) {
		resetPassword.mutate(
			{ phone, new_password: values.new_password },
			{ onSettled: () => form.reset() }
		);
	}

	return (
		<CenterFlex>
			<Title ta="center" order={2}>
				Reset Password
			</Title>
			<Text c="dimmed" ta="center">
				Choose a strong new password for your account.
			</Text>
			<Paper withBorder shadow="sm" p="lg" mt="lg" radius="md" w="100%" maw={400}>
				<form onSubmit={form.onSubmit(handleSubmit)}>
					<PasswordInput
						label="New Password"
						placeholder="********"
						withAsterisk
						key={form.key('new_password')}
						{...form.getInputProps('new_password')}
					/>
					<PasswordInput
						label="Confirm New Password"
						placeholder="********"
						withAsterisk
						key={form.key('confirm_password')}
						{...form.getInputProps('confirm_password')}
						mt="xs"
					/>
					<Button fullWidth mt="sm" type="submit" loading={resetPassword.isPending}>
						Reset Password
					</Button>
				</form>
			</Paper>
		</CenterFlex>
	);
}