import { createFileRoute } from "@tanstack/react-router";
import Videos from "@/pages/Videos";

import { publicHead } from "@/lib/public-seo";

export const Route = createFileRoute("/videos")({
  head: () => publicHead({ title: "Visa Videos | Visas.Guide", description: "Explainer videos on visa rules, passport rankings and rule changes from visas.guide.", path: "/videos" }),
  component: Videos,
});
