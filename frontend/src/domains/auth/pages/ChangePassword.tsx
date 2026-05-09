import { useChangePassword } from '@/domains/auth/mutations.ts';
import { isNotEmpty, useForm } from '@mantine/form';
import { validatePassword } from '@/shared/lib/validatePassword.ts';
import { CenterFlex } from '@/components/CenterFlex.tsx';
import { Button, Paper, PasswordInput, Text, Title } from '@mantine/core';

export function ChangePasswordPage() {
	const changePassword = useChangePassword();

	const form = useForm({
		initialValues: {
			old_password: '',
			new_password: '',
			confirm_password: '',
		},
		validate: {
			old_password: isNotEmpty('Current password is required'),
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

	async function handleChangePassword(values: typeof form.values) {
		changePassword.mutate(
			{
				old_password: values.old_password,
				new_password: values.new_password,
			},
			{
				onSettled: () => form.reset(),
			}
		);
	}

	return (
		<CenterFlex>
			<Title ta="center" order={2}>
				Change Password
			</Title>
			<Text c="dimmed">
				Please do not forget your new password, as you will need it to log in next time.
			</Text>
			<Paper withBorder shadow="sm" p="lg" mt="lg" radius="md" w="100%" maw={400}>
				<form onSubmit={form.onSubmit(handleChangePassword)}>
					<PasswordInput
						label="Current Password"
						placeholder="********"
						withAsterisk
						key={form.key('old_password')}
						{...form.getInputProps('old_password')}
					/>
					<PasswordInput
						label="New Password"
						placeholder="********"
						withAsterisk
						key={form.key('new_password')}
						{...form.getInputProps('new_password')}
						mt="xs"
					/>
					<PasswordInput
						label="Confirm New Password"
						placeholder="********"
						withAsterisk
						key={form.key('confirm_password')}
						{...form.getInputProps('confirm_password')}
						mt="xs"
					/>
					<Button fullWidth mt="sm" type="submit" loading={changePassword.isPending}>
						Change Password
					</Button>
				</form>
			</Paper>
		</CenterFlex>
	);
}