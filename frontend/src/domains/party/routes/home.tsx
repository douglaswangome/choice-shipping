import { usePartyContext } from '@/domains/party/context.tsx';
import { useNavigate } from '@tanstack/react-router';
import { useTable } from '@/hooks/use-table.ts';
import { routes } from '@/domains/party/routes/index.tsx';
import type { Party } from '@/domains/party/model.ts';
import { getColumns } from '@/domains/party/components/getColumns.tsx';
import { HomePage } from '@/components/HomePage.tsx';
import { OPERATIONS } from '@/domains/party/operations.ts';

export function Home() {
	const { response, loading } = usePartyContext();
	const navigate = useNavigate();

	const { table, state, setPage, setSize, setSearch } = useTable<typeof routes, Party>({
		route: routes,
		data: response,
		columns: getColumns(),
	});

	const subtitle = "List of parties in the system";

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
				value: {},
				children: null,
			}}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, subtitle)}
			onView={async(p) => await navigate({ to: "/parties/view/$id", params: { id: p.id }})}
			routes={routes}
		/>
	)
}