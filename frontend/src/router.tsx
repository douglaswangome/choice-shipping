import { createRootRouteWithContext, createRouter, Outlet } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { queryClient } from "@/shared/lib/queryClient.ts";
import { protectedRoute } from "@/domains/auth/routes/ProtectedRoute.tsx";
import { adminRoute } from "@/domains/auth/routes/AdminRoute.tsx";
import {
  publicAuthRouteTree,
  changePasswordRoute,
  registerRoute,
  profileRoute,
} from "@/domains/auth/routes/index.tsx";
import { route as dashboardRoute } from "@/domains/dashboard/routes/index.tsx"
import { routeTree as partyRouteTree } from "@/domains/party/routes/index.tsx";
import { routeTree as destPortRouteTree } from "@/domains/dest_port/routes/index.tsx";
import { routeTree as goodsDescriptionRouteTree } from "@/domains/goods_description/routes/index.tsx";
import { routeTree as manifestItemRouteTree } from "@/domains/manifest_item/routes/index.tsx";
import { routeTree as manifestRouteTree } from "@/domains/manifest/routes/index.tsx";
import { routeTree as deliveryNoteRouteTree } from "@/domains/delivery_note/routes/index.tsx";
import { routeTree as staffRouteTree } from "@/domains/staff/routes/index.tsx";
import { routeTree as roleRouteTree } from "@/domains/role/routes/index.tsx";
import { PermissionProvider } from '@/domains/permission/context.tsx';
import { AuthProvider } from '@/domains/auth/context.tsx';
import { StaffProvider } from '@/domains/staff/context.tsx';
import { RoleProvider } from '@/domains/role/context.tsx';

export const rootRoute = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  component: () => (
    <AuthProvider>
      <StaffProvider filters={{}}>
        <RoleProvider filters={{}}>
          <PermissionProvider>
            <Outlet />
          </PermissionProvider>
        </RoleProvider>
      </StaffProvider>
    </AuthProvider>
  ),
});

const adminTree = adminRoute.addChildren([registerRoute]);

const protectedDomainTree = protectedRoute.addChildren([
  dashboardRoute,
  changePasswordRoute,
  profileRoute,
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
