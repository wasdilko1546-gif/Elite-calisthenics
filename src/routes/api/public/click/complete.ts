import { createFileRoute } from "@tanstack/react-router";
import { handleClick } from "./prepare";

/** Click.uz COMPLETE endpoint (action = 1). */
export const Route = createFileRoute("/api/public/click/complete")({
  server: {
    handlers: {
      POST: async ({ request }) => handleClick(request, 1),
    },
  },
});
