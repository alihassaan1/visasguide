import { createFileRoute, redirect } from "@tanstack/react-router";

// Page removed in the admin cleanup. Old bookmarks land on the dashboard.
export const Route = createFileRoute("/admin/quick-wins")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/dashboard", replace: true });
  },
});
