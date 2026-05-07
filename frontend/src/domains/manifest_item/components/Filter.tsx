import type { Option } from '@/utils/toOptions.ts';
import { Filter } from '@/components/CustomFilter/Filter.tsx';

type Props = {
	options: Option[];
	selected: string[];
	loading: boolean;
	setManifestItem: (manifest: string[]) => Promise<void>;
}

export function ManifestItemFilter({ options, selected, loading, setManifestItem }: Props) {
	return (
		<Filter
			label={"Manifest Item"}
			placeholder={"Filter by manifest item"}
			loading={{
				isLoading: loading,
				message: "Loading Manifest Items...",
			}}
			nothingFoundMessage={"No manifest items found"}
			options={options}
			value={selected}
			onChange={async (values) => await setManifestItem(values)}
		/>
	)
}