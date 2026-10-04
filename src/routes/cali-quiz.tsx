import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/cali-quiz")({ component: () => <Outlet /> });
