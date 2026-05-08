import { Button, Group, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useEffect } from 'react';
import type { StaffFormValues } from '@/domains/staff/model.ts';
import type { FormProps } from '@/shared/lib/formProps.ts';

type Props = FormProps<StaffFormValues>;

export function Form({
	initialValues,
	onSubmit,
	onCancel,
	submitLabel = "Submit Staff",
	isSubmitting = false,
}: Props) {
	const form = useForm<StaffFormValues>({
		initialValues,
		validate: {
			name: (value) => (value.trim().length === 0 ? "Name is required" : null),
			phone: (value) => (value.trim().length === 0 ? "Phone is required" : null),
		},
	});

	useEffect(() => {
		form.setValues(initialValues);
		form.resetDirty(initialValues);
	}, [initialValues.name, initialValues.phone]);

	return (
		<form
			onSubmit={form.onSubmit((values) =>
				onSubmit({
					name: values.name.trim(),
					phone: values.phone.trim(),
				})
			)}
		>
			<Stack>
				<TextInput
					label="Name"
					placeholder="Enter staff name"
					required
					{...form.getInputProps("name")}
				/>
				<TextInput
					label="Phone"
					placeholder="Enter phone number"
					required
					{...form.getInputProps("phone")}
				/>
				<Group justify="flex-end">
					{onCancel ? (
						<Button variant="subtle" color="gray" onClick={onCancel} disabled={isSubmitting}>
							Cancel
						</Button>
					) : null}
					<Button type="submit" loading={isSubmitting}>
						{submitLabel}
					</Button>
				</Group>
			</Stack>
		</form>
	);
}
