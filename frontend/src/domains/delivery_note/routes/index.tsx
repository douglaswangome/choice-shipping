import { DeliveryNoteProvider } from "@/domains/delivery_note/context.tsx";
import { createRoute, Outlet } from "@tanstack/react-router";
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { Home } from "@/domains/delivery_note/routes/home.tsx";
import { viewRoute } from "@/domains/delivery_note/routes/view.tsx";
import { ManifestProvider } from "@/domains/manifest/context.tsx";
import { ManifestItemProvider } from "@/domains/manifest_item/context.tsx";
import { GoodsDescriptionProvider } from "@/domains/goods_description/context.tsx";
import { PartyProvider } from '@/domains/party/context.tsx';
import { StaffProvider } from '@/domains/staff/context.tsx';

function DeliveryNoteLayout() {
  const filters = routes.useSearch();

  return (
    <DeliveryNoteProvider filters={filters}>
      <ManifestItemProvider filters={{}}>
        <ManifestProvider filters={{}}>
          <GoodsDescriptionProvider filters={{}}>
           <PartyProvider filters={{}}>
             <StaffProvider filters={{}}>
               <Outlet />
             </StaffProvider>
           </PartyProvider>
          </GoodsDescriptionProvider>
        </ManifestProvider>
      </ManifestItemProvider>
    </DeliveryNoteProvider>
  );
}

export const routes = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/delivery_notes",
  component: DeliveryNoteLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => routes,
  path: "/",
  component: Home,
});

export const routeTree = routes.addChildren([indexRoute, viewRoute]);
