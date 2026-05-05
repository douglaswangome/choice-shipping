import { createRoute } from '@tanstack/react-router';
import { routes } from '@/domains/goods_description/routes/index.tsx';
import { useGetGoodsDescriptionByID } from '@/domains/goods_description/mutations.ts';
import { DomainView } from '@/components/DomainView.tsx';
import { ROTable } from '@/domains/goods_description/components/ROTable.tsx';
import { OPERATIONS } from '@/domains/goods_description/operations.ts';

export const viewRoute = createRoute({
	getParentRoute: () => routes,
	path: "view/$id",
	component: View,
});

export function View() {
	const { id } = viewRoute.useParams();
	const getGoodsDescriptionByID = useGetGoodsDescriptionByID(id);

	return (
		<DomainView
			item={getGoodsDescriptionByID.data}
			name={"Goods Description"}
			isLoading={getGoodsDescriptionByID.isLoading}
			isError={getGoodsDescriptionByID.isError}
			renderTable={(goodsDescription) => <ROTable goodsDescription={goodsDescription}/>}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, "")}
		/>
	)
}

