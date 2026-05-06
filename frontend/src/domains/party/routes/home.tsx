import { usePartyContext } from '@/domains/party/context.tsx';
import { useNavigate } from '@tanstack/react-router';
import { useTable } from '@/hooks/use-table.ts';
import { routes } from '@/domains/party/routes/index.tsx';
import type { Party } from '@/domains/party/model.ts';
import { getColumns } from '@/domains/party/components/getColumns.tsx';
import { HomePage } from '@/components/HomePage.tsx';
import { OPERATIONS } from '@/domains/party/operations.ts';
import { BooleanFilter } from '@/components/CustomFilter/Boolean.tsx';
import { useMemo } from 'react';
import { buildSubtitle } from '@/utils/buildSubtitle.ts';

export function Home() {
	const { response, loading } = usePartyContext();
	const navigate = useNavigate();

	const { table, state, setPage, setSize, setSearch, setIsShipper, setIsConsignee } = useTable<typeof routes, Party>({
		route: routes,
		data: response,
		columns: getColumns({
			onView: async(p) => await navigate({ to: "/parties/view/$id", params: { id: p.id }})
		}),
	});

	const subtitleBase = "List of parties in the system";
	const subtitle = useMemo(() => {
		return buildSubtitle(subtitleBase, [
			{
				label: "Shipper",
				ids: state.is_shipper === null ? undefined : String(state.is_shipper),
				map: { true: "Yes", false: "No" },
			},
			{
				label: "Consignee",
				ids: state.is_consignee === null ? undefined : String(state.is_consignee),
				map: { true: "Yes", false: "No" },
			},
		]);
	}, [state.is_shipper, state.is_consignee]);

	return (
		<HomePage<Party, typeof routes>
			info={{
				title: "Parties",
				description: "List of parties in the system",
			}}
			subtitle={subtitle}
			table={table}
			bottom={{ state, setPage, setSize, pages: response.total.pages, items: response.total.items }}
			loading={loading}
			search={{ q: state.q, handleSearch: setSearch }}
			filters={{
				value: {
					is_shipper: state.is_shipper,
					is_consignee: state.is_consignee,
				},
				children: (
					<>
						<BooleanFilter label={"Shipper"} value={state.is_shipper} setValue={setIsShipper}/>
						<BooleanFilter label={"Consignee"} value={state.is_consignee} setValue={setIsConsignee}/>
					</>
				),
			}}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, subtitle)}
			routes={routes}
		/>
	)
}