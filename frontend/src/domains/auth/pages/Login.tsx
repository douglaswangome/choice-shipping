import {
	Anchor,
	Button,
	Group,
	Paper,
	PasswordInput,
	TextInput,
	Title,
} from '@mantine/core';
import { CenterFlex } from '@/components/CenterFlex.tsx';

export function LoginPage() {
	return (
		<CenterFlex>
			<Title ta="center" order={2}>
				Welcome back!
			</Title>

			<Paper withBorder shadow="sm" p={"lg"} mt={"lg"} radius="md" w={"100%"} maw={400}>
				<TextInput
					label="Username/Phone"
					placeholder="f.lastname/+2547********"
					required
				/>
				<PasswordInput
					label="Password"
					placeholder="********"
					required
					mt={"xs"}
				/>
				<Group justify={"flex-end"} mt={"md"}>
					<Anchor component="button" size="sm">
						Forgot password?
					</Anchor>
				</Group>
				<Button fullWidth mt={"sm"}>
					Sign in
				</Button>
			</Paper>
		</CenterFlex>
	);
}