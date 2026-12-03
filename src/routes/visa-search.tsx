import { createFileRoute } from "@tanstack/react-router";
import VisaSearch from "@/pages/VisaSearch";

import { publicHead } from "@/lib/public-seo";

export const Route = createFileRoute("/visa-search")({
  head: () => publicHead({ title: "Visa Checker: Visa Requirements for Any Passport | Visas.Guide", description: "Choose your passport and destination to see the visa type, the stay limit and when the rule was last updated, with a link to the full guide for the route.", path: "/visa-search" }),
  component: VisaSearch,
});
