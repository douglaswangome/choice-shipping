import { useManifestItemContext } from '@/domains/manifest_item/context.tsx';
import { useNavigate } from '@tanstack/react-router';
import { useTable } from '@/hooks/use-table.ts';
import { routes } from '@/domains/manifest_item/routes/index.tsx';
import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import { getColumns } from '@/domains/manifest_item/components/getColumns.tsx';
import { HomePage } from '@/components/HomePage.tsx';
import { OPERATIONS } from '@/domains/manifest_item/operations.ts';
import { useManifestContext } from '@/domains/manifest/context.tsx';
import { usePartyContext } from '@/domains/party/context.tsx';
import { useMemo } from 'react';
import { CreatedAtFilter } from '@/components/CustomFilter/CreatedAt.tsx';
import { useCreatedAt } from '@/hooks/use-created-at.ts';
import { toOptions } from '@/utils/toOptions.ts';
import { ManifestFilter } from '@/domains/manifest/components/Filter.tsx';
import { PartyFilter } from '@/domains/party/components/Filter.tsx';
import { Filter } from '@/components/CustomFilter/Filter.tsx';
import { DELIVERY_STATUSES, MESSAGING_STATUSES } from '@/domains/manifest_item/constants.ts';
import { buildSubtitle } from '@/utils/buildSubtitle.ts';

export function Home() {
	const { response, loading } = useManifestItemContext();
	const navigate = useNavigate();

	const { map: manifests, loading: manifestsLoading } = useManifestContext();
	const { map: parties, loading: partiesLoading } = usePartyContext();

	const manifestOptions = toOptions(
		manifests,
		{
			value: "id",
			format: (val) => `${val.name}(${val.date})`
		}
	);

	const shipperOptions = useMemo(() => {
		return toOptions(
			Object.fromEntries(
				Object.entries(parties).filter(([, val]) => val.is_shipper)
			),
			{
				value: "id",
				format: (val) => `${val.name} (${val.phone ?? "No phone"})`,
			}
		);
	}, [parties]);

	const consigneeOptions = useMemo(() => {
		return toOptions(
			Object.fromEntries(
				Object.entries(parties).filter(([, val]) => val.is_consignee)
			),
			{
				value: "id",
				format: (val) => `${val.name} (${val.phone ?? "No phone"})`,
			}
		);
	}, [parties]);

	const {
		table,
		state,
		setPage,
		setSize,
		setSearch,
		setCreatedAt,
		setManifestID,
		setShipperID,
		setConsigneeID,
		setDeliveryStatus,
		setMessagingStatus,
	} = useTable<typeof routes, ManifestItem>({
		route: routes,
		data: response,
		columns: getColumns({
			manifests,
			parties,
			onView: async(mi) => await navigate({ to: "/manifest_items/view/$id", params: { id: mi.id }}),
		}),
		columnVisibility: {
			"Need Delivery": false,
		}
	});
	const { from, to } = useCreatedAt(state.created_at);

	const subtitleBase = "List of manifest items in the system";
	const subtitle = useMemo(() => {
		const createdAtIds = [from, to].filter(Boolean).join(",") || undefined;
		const createdAtMap = createdAtIds
			? Object.fromEntries([
				...(from ? [[from, from]] : []),
				...(to ? [[to, to]] : []),
			]) as Record<string, string>
			: undefined;
		const manifestMap = Object.fromEntries(
			Object.entries(manifests).map(([id, val]) => [id, `${val.name}(${val.date})`])
		);
		const partyMap = Object.fromEntries(
			Object.entries(parties).map(([id, val]) => [id, val.name])
		);
		const deliveryMap = Object.fromEntries(DELIVERY_STATUSES.map((s) => [s.value, s.label]));
		const messagingMap = Object.fromEntries(MESSAGING_STATUSES.map((s) => [s.value, s.label]));

		return buildSubtitle(subtitleBase, [
			{
				label: "Manifest",
				ids: state.manifest_id || undefined,
				map: manifestMap },
			{
				label: "Shipper",
				ids: state.shipper_id || undefined,
				map: partyMap },
			{
				label: "Consignee",
				ids: state.consignee_id || undefined,
				map: partyMap },
			{
				label: "Delivery",
				ids: state.delivery_status || undefined,
				map: deliveryMap },
			{
				label: "Message",
				ids: state.messaging_status || undefined,
				map: messagingMap },
			{
				label: "Created",
				ids: createdAtIds, map: createdAtMap },
		]);
	}, [from, to, manifests, parties, state.manifest_id, state.shipper_id, state.consignee_id, state.delivery_status, state.messaging_status]);

	const selected = useMemo(() => {
		return {
			manifest_id: state.manifest_id ? state.manifest_id.split(",").filter(Boolean) : [],
			shipper_id: state.shipper_id ? state.shipper_id.split(",").filter(Boolean) : [],
			consignee_id: state.consignee_id ? state.consignee_id.split(",").filter(Boolean) : [],
			delivery_status: state.delivery_status ? state.delivery_status.split(",").filter(Boolean) : [],
			messaging_status: state.messaging_status ? state.messaging_status.split(",").filter(Boolean) : [],
		}
	}, [state.manifest_id, state.shipper_id, state.consignee_id, state.delivery_status, state.messaging_status]);

	return (
		<HomePage<ManifestItem, typeof routes>
			info={{
				title: "Manifest Items",
				description: subtitle,
			}}
			subtitle={subtitle}
			table={table}
			bottom={{ state, setPage, setSize, pages: response.total.pages, items: response.total.items }}
			loading={loading || manifestsLoading || partiesLoading}
			search={{ q: state.q, handleSearch: setSearch }}
			filters={{
				value: {
					manifest_id: state.manifest_id,
					shipper_id: state.shipper_id,
					consignee_id: state.consignee_id,
					delivery_status: state.delivery_status,
					messaging_status: state.messaging_status,
				},
				children: (
					<>
						<ManifestFilter
							options={manifestOptions}
							selected={selected.manifest_id}
							loading={manifestsLoading}
							setManifest={setManifestID}
						/>
						<PartyFilter
							name={"Shipper"}
							options={shipperOptions}
							selected={selected.shipper_id}
							loading={partiesLoading}
							setParty={setShipperID}
						/>
						<PartyFilter
							name={"Consignee"}
							options={consigneeOptions}
							selected={selected.consignee_id}
							loading={partiesLoading}
							setParty={setConsigneeID}
						/>
						<Filter
							label={"Delivery Status"}
							placeholder={"Filter by delivery status"}
							loading={{ isLoading: false, message: "Loading delivery statuses..." }}
							nothingFoundMessage={"No delivery statuses found"}
							options={DELIVERY_STATUSES}
							value={selected.delivery_status}
							onChange={setDeliveryStatus}
						/>
						<Filter
							label={"Message Status"}
							placeholder={"Filter by message status"}
							loading={{ isLoading: false, message: "Loading message statuses..." }}
							nothingFoundMessage={"No delivery statuses found"}
							options={MESSAGING_STATUSES}
							value={selected.messaging_status}
							onChange={setMessagingStatus}
						/>
						<CreatedAtFilter from={from} to={to} setCreatedAt={setCreatedAt}/>
					</>
				),
			}}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, subtitle)}
			routes={routes}
		/>
	)
}

