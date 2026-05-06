import { useManifestContext } from '@/domains/manifest/context.tsx';
import { useNavigate } from '@tanstack/react-router';
import { useTable } from '@/hooks/use-table.ts';
import { routes } from '@/domains/manifest/routes/index.tsx';
import type { Manifest } from '@/domains/manifest/model.ts';
import { getColumns } from '@/domains/manifest/components/getColumns.tsx';
import { HomePage } from '@/components/HomePage.tsx';
import { OPERATIONS } from '@/domains/manifest/operations.ts';
import { Button } from '@mantine/core';
import { UploadSimpleIcon } from '@phosphor-icons/react';
import { CreatedAtFilter } from '@/components/CustomFilter/CreatedAt.tsx';
import { useMemo } from 'react';
import { DateFilter } from '@/components/CustomFilter/Date.tsx';
import { BooleanFilter } from '@/components/CustomFilter/Boolean.tsx';
import { buildSubtitle } from '@/utils/buildSubtitle.ts';
import { useCreatedAt } from '@/hooks/use-created-at.ts';

export function Home() {
	const { response, loading } = useManifestContext();
	const navigate = useNavigate();

	const { table, state, setPage, setSize, setSearch, setCreatedAt, setDate, setGroupage } = useTable<typeof routes, Manifest>({
		route: routes,
		data: response,
		columns: getColumns({
			onView: async(m) => await navigate({ to: "/manifests/view/$id", params: { id: m.id }})
		}),
	});
	const { from, to } = useCreatedAt(state.created_at);

	const baseSubtitle = "List of manifests in the system";
	const subtitle = useMemo(() => {
		const createdAtIds = [from, to].filter(Boolean).join(",") || undefined;
		const createdAtMap = createdAtIds
			? Object.fromEntries([
				...(from ? [[from, from]] : []),
				...(to ? [[to, to]] : []),
			]) as Record<string, string>
			: undefined;

		return buildSubtitle(baseSubtitle, [
			{
				label: "Groupage",
				ids: state.groupage === null ? undefined : String(state.groupage),
				map: {
					true: "Yes",
					false: "No",
				},
			},
			{
				label: "Date",
				ids: state.date || undefined,
				map: state.date ? { [state.date]: state.date } : undefined,
			},
			{
				label: "Created",
				ids: createdAtIds,
				map: createdAtMap,
			},
		]);
	}, [from, to, state.date, state.groupage]);

	return (
		<HomePage<Manifest, typeof routes>
			info={{
				title: "Manifests",
				description: subtitle,
			}}
			subtitle={subtitle}
			table={table}
			bottom={{ state, setPage, setSize, pages: response.total.pages, items: response.total.items }}
			loading={loading}
			search={{ q: state.q, handleSearch: setSearch }}
			filters={{
				value: { date: state.date, groupage: state.groupage },
				children: (
					<>
						<BooleanFilter label={"Groupage"} value={state.groupage} setValue={setGroupage}/>
						<DateFilter label={"Date"} date={state.date} setDate={setDate}/>
						<CreatedAtFilter from={from} to={to} setCreatedAt={setCreatedAt}/>
					</>
				),
			}}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, subtitle)}
			routes={routes}
			addButton={(
				<Button
					leftSection={<UploadSimpleIcon size={16}/>}
					onClick={async () => await navigate({ to: "/manifests/upload" })}
				>
					Upload Manifest
				</Button>
			)}
		/>
	)
}
