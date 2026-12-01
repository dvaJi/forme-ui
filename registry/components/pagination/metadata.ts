import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "pagination",
  title: "Pagination",
  description:
    "Page links rendered on the server, with the ends always reachable and a gap only where it hides more than one page. Previous and next hold their place on the first and last page, so nothing shifts as you click through.",
  category: "navigation",
  tier: "free",
  keywords: ["pagination", "pager", "pages", "next", "previous", "table pagination"],
  entry: "./pagination.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
