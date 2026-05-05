import { useGoodsDescriptionContext } from '@/domains/goods_description/context.tsx';
import { useNavigate } from '@tanstack/react-router';
import { useTable } from '@/hooks/use-table.ts';
import { routes } from '@/domains/goods_description/routes/index.tsx';
import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import { getColumns } from '@/domains/goods_description/components/getColumns.tsx';
import { HomePage } from '@/components/HomePage.tsx';
import { OPERATIONS } from '@/domains/goods_description/operations.ts';

export function Home() {
	const { response, loading } = useGoodsDescriptionContext();
	const navigate = useNavigate();

	const { table, state, setPage, setSize, setSearch } = useTable<typeof routes, GoodsDescription>({
		route: routes,
		data: response,
		columns: getColumns(),
	});

	const subtitle = "List of goods descriptions in the system";

	return (
		<HomePage<GoodsDescription, typeof routes>
			info={{
				title: "Goods Descriptions",
				description: "List of goods descriptions in the system",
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
			onView={async(g) => await navigate({ to: "/goods_descriptions/view/$id" as any, params: { id: g.id } as any })}
			routes={routes}
		/>
	)
}


