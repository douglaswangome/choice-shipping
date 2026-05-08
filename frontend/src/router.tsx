import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { queryClient } from "@/shared/lib/queryClient.ts";
import { Title } from "@mantine/core";
import { Layout } from "@/shared/Layout.tsx";
import { protectedRoute } from "@/domains/auth/routes/ProtectedRoute.tsx";
import { adminRoute } from "@/domains/auth/routes/AdminRoute.tsx";
import {
  publicAuthRouteTree,
  changePasswordRoute,
  registerRoute,
} from "@/domains/auth/routes/index.tsx";
import { routeTree as partyRouteTree } from "@/domains/party/routes/index.tsx";
import { routeTree as destPortRouteTree } from "@/domains/dest_port/routes/index.tsx";
import { routeTree as goodsDescriptionRouteTree } from "@/domains/goods_description/routes/index.tsx";
import { routeTree as manifestItemRouteTree } from "@/domains/manifest_item/routes/index.tsx";
import { routeTree as manifestRouteTree } from "@/domains/manifest/routes/index.tsx";
import { routeTree as deliveryNoteRouteTree } from "@/domains/delivery_note/routes/index.tsx";
import { routeTree as staffRouteTree } from "@/domains/staff/routes/index.tsx";
import { routeTree as roleRouteTree } from "@/domains/role/routes/index.tsx";
import { PermissionProvider } from '@/domains/permission/context.tsx';

export const rootRoute = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  component: () => (
    <PermissionProvider>
      <Layout />
    </PermissionProvider>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <Title>Dashboard</Title>,
});

const adminTree = adminRoute.addChildren([registerRoute]);

const protectedDomainTree = protectedRoute.addChildren([
  changePasswordRoute,
  partyRouteTree,
  destPortRouteTree,
  goodsDescriptionRouteTree,
  manifestItemRouteTree,
  manifestRouteTree,
  deliveryNoteRouteTree,
  staffRouteTree,
  roleRouteTree,
  adminTree,
]);

const routeTree = rootRoute.addChildren([
  indexRoute,
  publicAuthRouteTree,
  protectedDomainTree,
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
