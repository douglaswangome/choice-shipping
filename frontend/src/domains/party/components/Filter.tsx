import type { Option } from '@/utils/toOptions.ts';
import { Filter } from '@/components/CustomFilter/Filter.tsx';

type Props = {
	name: string;
	options: Option[];
	selected: string[];
	loading: boolean;
	setParty: (manifest: string[]) => Promise<void>;
}

export function PartyFilter({ name, options, selected, loading, setParty }: Props) {
	return (
		<Filter
			label={name}
			placeholder={`Filter by ${name.toLowerCase()}`}
			loading={{
				isLoading: loading,
				message: `Loading ${name}...`,
			}}
			nothingFoundMessage={`No ${name} found`}
			options={options}
			value={selected}
			onChange={async (values) => await setParty(values)}
		/>
	)
}