import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { queryClient } from "@/shared/lib/queryClient.ts";
import { Title } from "@mantine/core";
import { Layout } from "@/shared/Layout.tsx";
import { routeTree as partyRouteTree } from "@/domains/party/routes/index.tsx";
import { routeTree as destPortRouteTree } from "@/domains/dest_port/routes/index.tsx";
import { routeTree as goodsDescriptionRouteTree } from "@/domains/goods_description/routes/index.tsx";
import { routeTree as manifestItemRouteTree } from "@/domains/manifest_item/routes/index.tsx";
import { routeTree as manifestRouteTree } from "@/domains/manifest/routes/index.tsx";
import { routeTree as deliveryNoteRouteTree } from "@/domains/delivery_note/routes/index.tsx";

export const rootRoute = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  component: () => <Layout />,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <Title>Dashboard</Title>,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  partyRouteTree,
  destPortRouteTree,
  goodsDescriptionRouteTree,
  manifestItemRouteTree,
  manifestRouteTree,
  deliveryNoteRouteTree,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
  context: { queryClient },
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
