import { SegmentedControl, Stack, Text } from '@mantine/core';
import type { BooleanOrNull } from '@/hooks/use-filters.ts';

type Props = {
	label: string;
	value: BooleanOrNull;
	setValue: (value: BooleanOrNull) => Promise<void>;
}

export function BooleanFilter({ label, value, setValue }: Props) {
	const internalValue = value === null ? "none" : String(value);

	function handleChange(val: string) {
		let newValue: BooleanOrNull;

		if (val === "true") newValue = true;
		else if (val === "false") newValue = false;
		else newValue = null;

		void setValue(newValue);
	}

	return (
		<Stack gap={0}>
			<Text size={"sm"} fw={600}>{label}</Text>
			<SegmentedControl
				color={value === true ? "green" : value === false ? "red" : undefined}
				data={[
					{ label: "True", value: "true" },
					{ label: "False", value: "false" },
					{ label: "None", value: "none" },
				]}
				value={internalValue}
				onChange={handleChange}
			/>
		</Stack>
	);
}