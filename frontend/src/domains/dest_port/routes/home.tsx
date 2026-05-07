import { useDestPortContext } from '@/domains/dest_port/context.tsx';
import { useNavigate } from '@tanstack/react-router';
import { useTable } from '@/hooks/use-table.ts';
import { routes } from '@/domains/dest_port/routes/index.tsx';
import type { DestPort } from '@/domains/dest_port/model.ts';
import { getColumns } from '@/domains/dest_port/components/getColumns.tsx';
import { HomePage } from '@/components/HomePage.tsx';
import { OPERATIONS } from '@/domains/dest_port/operations.ts';

export function Home() {
	const { response, loading } = useDestPortContext();
	const navigate = useNavigate();

	const { table, state, setPage, setSize, setSearch } = useTable<typeof routes, DestPort>({
		route: routes,
		data: response,
		columns: getColumns({
			onView: async(d) => await navigate({ to: "/dest_ports/view/$id", params: { id: d.id }})
		}),
	});

	const subtitle = "List of destination ports in the system";

	return (
		<HomePage<DestPort, typeof routes>
			info={{
				title: "Destination Ports",
				description: "List of destination ports in the system",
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
			routes={routes}
		/>
	)
}

