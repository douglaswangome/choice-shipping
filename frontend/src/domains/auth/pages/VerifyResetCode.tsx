import { useVerifyResetCode } from '@/domains/auth/mutations.ts';
import { useForm } from '@mantine/form';
import { CenterFlex } from '@/components/CenterFlex.tsx';
import { Anchor, Button, Paper, PinInput, Text, Title } from '@mantine/core';
import { Link, useSearch } from '@tanstack/react-router';

export function VerifyResetCodePage() {
	const { phone } = useSearch({ from: '/auth/verify-reset-code' });
	const verifyCode = useVerifyResetCode();

	const form = useForm({
		initialValues: {
			code: '',
		},
		validate: {
			code: (value) => (value.length !== 6 ? 'Please enter the 6-digit code' : null),
		},
		onSubmitPreventDefault: 'always',
	});

	async function handleSubmit(values: typeof form.values) {
		verifyCode.mutate(
			{ phone, code: values.code },
			{ onSettled: () => form.reset() }
		);
	}

	return (
		<CenterFlex>
			<Title ta="center" order={2}>
				Enter Reset Code
			</Title>
			<Text c="dimmed" ta="center">
				Enter the 6-digit code sent to {phone}.
			</Text>
			<Paper withBorder shadow="sm" p="lg" mt="lg" radius="md" w="100%" maw={400}>
				<form onSubmit={form.onSubmit(handleSubmit)}>
					<Text size="sm" fw={500} mb={4}>
						Reset Code <span style={{ color: 'var(--mantine-color-red-6)' }}>*</span>
					</Text>
					<PinInput
						length={6}
						type="number"
						oneTimeCode
						key={form.key('code')}
						{...form.getInputProps('code')}
					/>
					{form.errors.code && (
						<Text c="red" size="xs" mt={4}>
							{form.errors.code}
						</Text>
					)}
					<Button fullWidth mt="sm" type="submit" loading={verifyCode.isPending}>
						Verify Code
					</Button>
				</form>
			</Paper>
			<Text c="dimmed" size="sm" mt="md">
				Didn't receive a code?{' '}
				<Anchor component={Link} to={"/auth/forgot-password"}>
					Request again
				</Anchor>
			</Text>
		</CenterFlex>
	);
}