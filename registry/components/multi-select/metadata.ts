import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "multi-select",
  title: "Multi Select",
  description:
    "Choose several options from a long list: removable chips you can type into to filter, over a list where each option toggles. Groups, a max with a counter, Backspace and arrow keys through the chips, and plain form submission — on Base UI's Combobox.",
  category: "inputs",
  tier: "free",
  keywords: [
    "multi select",
    "multiselect",
    "tags input",
    "chips",
    "combobox",
    "token input",
    "autocomplete",
  ],
  entry: "./multi-select.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
