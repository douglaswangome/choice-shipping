import { MultiSelect } from "@mantine/core";
import type { Option } from "@/utils/toOptions.ts";

type Props = {
	label: string;
	placeholder: string;
	loading: {
		isLoading: boolean;
		message: string;
	}
	nothingFoundMessage: string;
	options: Option[];
	value: string[];
	onChange: (values: string[]) => Promise<void>;
}

export function Filter({ label, placeholder, loading, nothingFoundMessage, options, value, onChange }: Props) {
	return (
		<MultiSelect
			label={label}
			placeholder={placeholder}
			clearable
			searchable
			comboboxProps={{ withinPortal: false }}
			data={options}
			value={value}
			onChange={onChange}
			nothingFoundMessage={loading.isLoading ? loading.message : nothingFoundMessage}
			disabled={loading.isLoading}
			maw={300}
		/>
	)
}