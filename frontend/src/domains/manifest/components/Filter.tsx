import type { Option } from '@/utils/toOptions.ts';
import { Filter } from '@/components/CustomFilter/Filter.tsx';

type Props = {
	options: Option[];
	selected: string[];
	loading: boolean;
	setManifest: (manifest: string[]) => Promise<void>;
}

export function ManifestFilter({ options, selected, loading, setManifest }: Props) {
	return (
		<Filter
			label={"Manifest"}
			placeholder={"Filter by manifest"}
			loading={{
				isLoading: loading,
				message: "Loading Manifests...",
			}}
			nothingFoundMessage={"No manifests found"}
			options={options}
			value={selected}
			onChange={async (values) => await setManifest(values)}
		/>
	)
}