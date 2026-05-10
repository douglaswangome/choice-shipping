import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import dayjs from 'dayjs';
import {
	fetchDeliveryNoteStats,
	fetchGoodsDescriptionStats,
	fetchManifestStats,
	fetchPartyStats,
} from '@/domains/dashboard/operations.ts';
import type { Manifest } from '@/domains/manifest/model.ts';
import type { DeliveryNoteResponse } from '@/domains/delivery_note/model.ts';

type BarDataPoint = {
	date: string;
	Manifests: number;
	'Delivery Notes': number;
};

function buildBarData(
	manifests: Manifest[],
	deliveryNotes: DeliveryNoteResponse[],
	from: string,
	to: string,
): BarDataPoint[] {
	const diffDays = dayjs(to).diff(dayjs(from), 'day') + 1;
	const fmt = diffDays <= 31 ? 'DD MMM' : 'MMM YYYY';
	const bucket = (date: string) => dayjs(date).format(fmt);

	const map: Record<string, BarDataPoint> = {};

	for (const m of manifests) {
		const key = bucket(m.created_at ?? dayjs().format('YYYY-MM-DD'));
		if (!map[key]) map[key] = { date: key, Manifests: 0, 'Delivery Notes': 0 };
		map[key].Manifests += 1;
	}
	for (const d of deliveryNotes) {
		const key = bucket(d.created_at ?? d.delivered_at);
		if (!map[key]) map[key] = { date: key, Manifests: 0, 'Delivery Notes': 0 };
		map[key]['Delivery Notes'] += 1;
	}

	return Object.values(map).sort((a, b) =>
		dayjs(a.date, fmt).isAfter(dayjs(b.date, fmt)) ? 1 : -1,
	);
}

export function useDashboardStats(from: string, to: string) {
	const manifestQuery = useQuery({
		queryKey: ['dashboard-manifests', { from, to }],
		queryFn: () => fetchManifestStats({ from, to }),
		staleTime: 1000 * 60 * 2,
	});

	const deliveryQuery = useQuery({
		queryKey: ['dashboard-delivery-notes', { from, to }],
		queryFn: () => fetchDeliveryNoteStats({ from, to }),
		staleTime: 1000 * 60 * 2,
	});

	const partyQuery = useQuery({
		queryKey: ['dashboard-parties', { from, to }],
		queryFn: () => fetchPartyStats({ from, to }),
		staleTime: 1000 * 60 * 2,
	});

	const goodsQuery = useQuery({
		queryKey: ['dashboard-goods', { from, to }],
		queryFn: () => fetchGoodsDescriptionStats({ from, to }),
		staleTime: 1000 * 60 * 2,
	});

	const isLoading =
		manifestQuery.isLoading ||
		deliveryQuery.isLoading ||
		partyQuery.isLoading ||
		goodsQuery.isLoading;

	const manifests = manifestQuery.data?.content ?? [];
	const deliveryNotes = deliveryQuery.data?.content ?? [];
	const parties = partyQuery.data?.content ?? [];
	const goods = goodsQuery.data?.content ?? [];

	const totalManifests = manifestQuery.data?.total.items ?? 0;
	const totalDeliveryNotes = deliveryQuery.data?.total.items ?? 0;
	const totalParties = partyQuery.data?.total.items ?? 0;
	const totalGoods = goodsQuery.data?.total.items ?? 0;

	const delivered = goods.reduce((sum, gd) => sum + (gd.delivered_quantity ?? 0), 0);
	const totalQuantity = goods.reduce((sum, gd) => sum + (gd.quantity ?? 0), 0);
	const remaining = Math.max(0, totalQuantity - delivered);
	const deliveryPct = totalQuantity > 0 ? Math.round((delivered / totalQuantity) * 100) : 0;

	const newShippers = parties.filter((p) => p.is_shipper).length;
	const newConsignees = parties.filter((p) => p.is_consignee).length;

	const barData = useMemo(
		() => buildBarData(manifests, deliveryNotes, from, to),
		[manifests, deliveryNotes, from, to],
	);

	return {
		isLoading,
		totalManifests,
		totalDeliveryNotes,
		totalParties,
		totalGoods,
		delivered,
		totalQuantity,
		remaining,
		deliveryPct,
		newShippers,
		newConsignees,
		barData,
	};
}