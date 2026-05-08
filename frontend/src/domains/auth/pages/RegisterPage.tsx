import {
	Button,
	Card,
	Divider,
	Group,
	Select,
	Stack,
	Stepper,
	Text,
	TextInput,
	ThemeIcon,
	Alert,
	CopyButton,
	Code,
} from '@mantine/core';
import {
	UserIcon,
	PhoneIcon,
	IdentificationCardIcon,
	ShieldCheckIcon,
	CheckCircleIcon,
	CopyIcon,
	CheckIcon,
	WarningCircleIcon,
} from '@phosphor-icons/react';
import { useState } from 'react';
import { useRegister } from '@/domains/auth/mutations.ts';

const ROLES = [
	{ value: 'admin', label: 'Admin' },
	{ value: 'manager', label: 'Manager' },
	{ value: 'staff', label: 'Staff' },
];

type StepOneData = {
	name: string;
	phone: string;
};

type StepTwoData = {
	username: string;
	role_id: string;
};

type GeneratedCredentials = {
	username: string;
	generated_password: string;
};

export function RegisterPage() {
	const register = useRegister();

	const [active, setActive] = useState(0);
	const [stepOne, setStepOne] = useState<StepOneData>({ name: '', phone: '' });
	const [stepTwo, setStepTwo] = useState<StepTwoData>({ username: '', role_id: '' });
	const [credentials, setCredentials] = useState<GeneratedCredentials | null>(null);

	// ── Validation ─────────────────────────────────────────────────────────────
	function stepOneValid(): boolean {
		return stepOne.name.trim().length > 0 && stepOne.phone.trim().length > 0;
	}

	function stepTwoValid(): boolean {
		return stepTwo.username.trim().length > 0 && stepTwo.role_id.length > 0;
	}

	// ── Submit ─────────────────────────────────────────────────────────────────
	function handleSubmit() {
		register.mutate(
			{
				name: stepOne.name.trim(),
				phone: stepOne.phone.trim(),
				username: stepTwo.username.trim(),
				role_id: stepTwo.role_id,
			},
			{
				onSuccess: (data) => {
					setCredentials({
						username: data.username,
						generated_password: data.generated_password,
					});
					setActive(2);
				},
			}
		);
	}

	function handleReset() {
		setActive(0);
		setStepOne({ name: '', phone: '' });
		setStepTwo({ username: '', role_id: '' });
		setCredentials(null);
	}

	return (
		<Stack maw={560} mx="auto" mt="xl">
			<Stack gap={2}>
				<Text size="xl" fw={600}>Register Staff</Text>
				<Text size="sm" c="dimmed">Create a new staff account. The generated password will be shown once.</Text>
			</Stack>

			<Card withBorder radius="md" padding="xl">
				<Stepper active={active} allowNextStepsSelect={false}>

					{/* ── Step 1: Personal Info ───────────────────────────── */}
					<Stepper.Step
						label="Personal Info"
						description="Name & phone"
						icon={<UserIcon size={18} />}
					>
						<Stack mt="md">
							<TextInput
								label="Full Name"
								placeholder="Jane Doe"
								leftSection={<UserIcon size={16} />}
								value={stepOne.name}
								onChange={(e) => setStepOne((p) => ({ ...p, name: e.currentTarget.value }))}
								required
							/>
							<TextInput
								label="Phone Number"
								placeholder="+254700000000"
								leftSection={<PhoneIcon size={16} />}
								value={stepOne.phone}
								onChange={(e) => setStepOne((p) => ({ ...p, phone: e.currentTarget.value }))}
								required
							/>
							<Group justify="flex-end" mt="sm">
								<Button
									onClick={() => setActive(1)}
									disabled={!stepOneValid()}
								>
									Next
								</Button>
							</Group>
						</Stack>
					</Stepper.Step>

					{/* ── Step 2: Account Info ────────────────────────────── */}
					<Stepper.Step
						label="Account"
						description="Username & role"
						icon={<IdentificationCardIcon size={18} />}
					>
						<Stack mt="md">
							<TextInput
								label="Username"
								placeholder="jane.doe"
								leftSection={<IdentificationCardIcon size={16} />}
								value={stepTwo.username}
								onChange={(e) => setStepTwo((p) => ({ ...p, username: e.currentTarget.value }))}
								required
							/>
							<Select
								label="Role"
								placeholder="Select role"
								leftSection={<ShieldCheckIcon size={16} />}
								data={ROLES}
								value={stepTwo.role_id}
								onChange={(val) => setStepTwo((p) => ({ ...p, role_id: val ?? '' }))}
								required
							/>
							<Group justify="space-between" mt="sm">
								<Button variant="subtle" color="gray" onClick={() => setActive(0)}>
									Back
								</Button>
								<Button
									onClick={handleSubmit}
									loading={register.isPending}
									disabled={!stepTwoValid()}
								>
									Register
								</Button>
							</Group>
						</Stack>
					</Stepper.Step>

					{/* ── Step 3: Done ────────────────────────────────────── */}
					<Stepper.Step
						label="Done"
						description="Share credentials"
						icon={<CheckCircleIcon size={18} />}
					>
						<Stack mt="md">
							<ThemeIcon size={48} radius="xl" color="teal" variant="light" mx="auto">
								<CheckCircleIcon size={28} />
							</ThemeIcon>

							<Text ta="center" fw={600}>Staff registered successfully</Text>
							<Text ta="center" size="sm" c="dimmed">
								Share these credentials with the staff member. The password will not be shown again.
							</Text>

							<Alert
								color="yellow"
								icon={<WarningCircleIcon size={16} />}
								title="One-time password"
							>
								Copy and send this via SMS. Once you leave this page, the password cannot be recovered.
							</Alert>

							<Divider />

							<Stack gap="xs">
								<Group justify="space-between">
									<Text size="sm" c="dimmed">Username</Text>
									<Group gap="xs">
										<Code>{credentials?.username}</Code>
										<CopyButton value={credentials?.username ?? ''}>
											{({ copied, copy }) => (
												<Button
													size="compact-xs"
													variant="subtle"
													color={copied ? 'teal' : 'gray'}
													onClick={copy}
													leftSection={copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
												>
													{copied ? 'Copied' : 'Copy'}
												</Button>
											)}
										</CopyButton>
									</Group>
								</Group>

								<Group justify="space-between">
									<Text size="sm" c="dimmed">Password</Text>
									<Group gap="xs">
										<Code>{credentials?.generated_password}</Code>
										<CopyButton value={credentials?.generated_password ?? ''}>
											{({ copied, copy }) => (
												<Button
													size="compact-xs"
													variant="subtle"
													color={copied ? 'teal' : 'gray'}
													onClick={copy}
													leftSection={copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
												>
													{copied ? 'Copied' : 'Copy'}
												</Button>
											)}
										</CopyButton>
									</Group>
								</Group>
							</Stack>

							<Divider />

							<Group justify="flex-end">
								<Button variant="light" onClick={handleReset}>
									Register another
								</Button>
							</Group>
						</Stack>
					</Stepper.Step>

				</Stepper>
			</Card>
		</Stack>
	);
}