import { StaffProvider } from "@/domains/staff/context.tsx";
import { createRoute, Outlet } from "@tanstack/react-router";
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { Home } from "@/domains/staff/routes/home.tsx";
import { updateRoute } from "@/domains/staff/routes/update.tsx";
import { viewRoute } from "@/domains/staff/routes/view.tsx";
import { RoleProvider } from '@/domains/role/context.tsx';

function StaffLayout() {
  const filters = routes.useSearch();

  return (
    <StaffProvider filters={filters}>
      <RoleProvider filters={{}}>
        <Outlet />
      </RoleProvider>
    </StaffProvider>
  );
}

export const routes = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/staff",
  component: StaffLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => routes,
  path: "/",
  component: Home,
});

export const routeTree = routes.addChildren([
  indexRoute,
  updateRoute,
  viewRoute,
]);
