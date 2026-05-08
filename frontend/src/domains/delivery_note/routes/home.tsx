import { useDeliveryNoteContext } from "@/domains/delivery_note/context.tsx";
import { useNavigate } from "@tanstack/react-router";
import { useTable } from "@/hooks/use-table.ts";
import { routes } from "@/domains/delivery_note/routes/index.tsx";
import type { DeliveryNoteResponse } from "@/domains/delivery_note/model.ts";
import { getColumns } from "@/domains/delivery_note/components/getColumns.tsx";
import { HomePage } from "@/components/HomePage.tsx";
import { OPERATIONS } from "@/domains/delivery_note/operations.ts";
import { useManifestContext } from "@/domains/manifest/context.tsx";
import { useManifestItemContext } from "@/domains/manifest_item/context.tsx";
import { useMemo } from "react";
import { toOptions } from "@/utils/toOptions.ts";
import { ManifestFilter } from "@/domains/manifest/components/Filter.tsx";
import { ManifestItemFilter } from "@/domains/manifest_item/components/Filter.tsx";
import { CreatedAtFilter } from "@/components/CustomFilter/CreatedAt.tsx";
import { useCreatedAt } from "@/hooks/use-created-at.ts";
import { buildSubtitle } from "@/utils/buildSubtitle.ts";

export function Home() {
  const { response, loading } = useDeliveryNoteContext();
  const navigate = useNavigate();

  const { map: manifests, loading: manifestsLoading } = useManifestContext();
  const { map: manifestItems, loading: manifestItemsLoading } =
    useManifestItemContext();

  const manifestOptions = toOptions(manifests, {
    value: "id",
    format: (val) => `${val.name}(${val.date})`,
  });

  const manifestItemOptions = toOptions(manifestItems, {
    value: "id",
    format: (val) => {
      const manifestName = manifests[val.manifest_id]?.name ?? val.manifest_id;
      return `${val.hbl} (${manifestName})`;
    },
  });

  const {
    table,
    state,
    setPage,
    setSize,
    setSearch,
    setCreatedAt,
    setManifestID,
    setManifestItemID,
  } = useTable<typeof routes, DeliveryNoteResponse>({
    route: routes,
    data: response,
    columns: getColumns({
      manifests,
      manifestItems,
      onView: async (note) =>
        await navigate({
          to: "/delivery_notes/view/$id",
          params: { id: note.id },
        }),
    }),
  });

  const { from, to } = useCreatedAt(state.created_at);

  const subtitleBase = "List of delivery notes in the system";
  const subtitle = useMemo(() => {
    const createdAtIds = [from, to].filter(Boolean).join(",") || undefined;
    const createdAtMap = createdAtIds
      ? (Object.fromEntries([
          ...(from ? [[from, from]] : []),
          ...(to ? [[to, to]] : []),
        ]) as Record<string, string>)
      : undefined;

    const manifestMap = Object.fromEntries(
      Object.entries(manifests).map(([id, val]) => [
        id,
        `${val.name}(${val.date})`,
      ]),
    );

    const manifestItemMap = Object.fromEntries(
      Object.entries(manifestItems).map(([id, val]) => {
        const manifestName =
          manifests[val.manifest_id]?.name ?? val.manifest_id;
        return [id, `${val.hbl} (${manifestName})`];
      }),
    );

    return buildSubtitle(subtitleBase, [
      {
        label: "Manifest",
        ids: state.manifest_id || undefined,
        map: manifestMap,
      },
      {
        label: "Manifest Item",
        ids: state.manifest_item_id || undefined,
        map: manifestItemMap,
      },
      { label: "Created", ids: createdAtIds, map: createdAtMap },
    ]);
  }, [
    from,
    to,
    manifests,
    manifestItems,
    state.manifest_id,
    state.manifest_item_id,
  ]);

  const selected = useMemo(() => {
    return {
      manifest_id: state.manifest_id
        ? state.manifest_id.split(",").filter(Boolean)
        : [],
      manifest_item_id: state.manifest_item_id
        ? state.manifest_item_id.split(",").filter(Boolean)
        : [],
    };
  }, [state.manifest_id, state.manifest_item_id]);

  return (
    <HomePage<DeliveryNoteResponse, typeof routes>
      info={{
        title: "Delivery Notes",
        description: subtitle,
      }}
      subtitle={subtitle}
      table={table}
      bottom={{
        state,
        setPage,
        setSize,
        pages: response.total.pages,
        items: response.total.items,
      }}
      loading={loading || manifestsLoading || manifestItemsLoading}
      search={{ q: state.q, handleSearch: setSearch }}
      filters={{
        value: {
          manifest_id: state.manifest_id,
          manifest_item_id: state.manifest_item_id,
          created_at: state.created_at,
        },
        children: (
          <>
            <ManifestFilter
              options={manifestOptions}
              selected={selected.manifest_id}
              loading={manifestsLoading}
              setManifest={setManifestID}
            />
            <ManifestItemFilter
              options={manifestItemOptions}
              selected={selected.manifest_item_id}
              loading={manifestItemsLoading}
              setManifestItem={setManifestItemID}
            />
            <CreatedAtFilter from={from} to={to} setCreatedAt={setCreatedAt} />
          </>
        ),
      }}
      onExport={(ids, filters) => OPERATIONS.download(ids, filters, subtitle)}
      routes={routes}
    />
  );
}
