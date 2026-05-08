import { StaffProvider } from "@/domains/staff/context.tsx";
import { createRoute, Outlet } from "@tanstack/react-router";
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { Home } from "@/domains/staff/routes/home.tsx";
import { addRoute } from "@/domains/staff/routes/add.tsx";
import { updateRoute } from "@/domains/staff/routes/update.tsx";
import { viewRoute } from "@/domains/staff/routes/view.tsx";

function StaffLayout() {
  const filters = routes.useSearch();

  return (
    <StaffProvider filters={filters}>
      <Outlet />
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
  addRoute,
  updateRoute,
  viewRoute,
]);
