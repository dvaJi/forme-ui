import { Treemap, type TreemapNode } from "../treemap";

// A production bundle in kilobytes: two levels drawn at once, packages around their files.
const bundle: TreemapNode[] = [
  {
    id: "react-dom",
    label: "react-dom",
    children: [
      { id: "react-dom/client", label: "client.js", value: 128 },
      { id: "react-dom/server", label: "server.js", value: 41 },
      { id: "react-dom/shared", label: "shared.js", value: 12 },
    ],
  },
  {
    id: "app",
    label: "app",
    children: [
      { id: "app/dashboard", label: "dashboard.tsx", value: 46 },
      { id: "app/editor", label: "editor.tsx", value: 38 },
      { id: "app/settings", label: "settings.tsx", value: 17 },
      { id: "app/auth", label: "auth.tsx", value: 9 },
    ],
  },
  {
    id: "charts",
    label: "@tanstack/charts",
    children: [
      { id: "charts/core", label: "core.js", value: 34 },
      { id: "charts/scales", label: "scales.js", value: 18 },
      { id: "charts/motion", label: "motion.js", value: 7 },
    ],
  },
  {
    id: "base-ui",
    label: "@base-ui/react",
    children: [
      { id: "base-ui/menu", label: "menu.js", value: 14 },
      { id: "base-ui/dialog", label: "dialog.js", value: 11 },
      { id: "base-ui/popover", label: "popover.js", value: 9 },
      { id: "base-ui/utils", label: "utils.js", value: 6 },
    ],
  },
  {
    id: "date-fns",
    label: "date-fns",
    children: [
      { id: "date-fns/format", label: "format.js", value: 11 },
      { id: "date-fns/locale", label: "locale.js", value: 8 },
    ],
  },
];

const kb = (value: number) => `${value.toLocaleString("en-US")} kB`;

export function NestedExample() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">Bundle size</p>
      <p className="mt-1 text-body-regular text-foreground">
        Half the weight ships from one package.
      </p>
      <Treemap
        className="mt-5"
        label="Production bundle size by package and file"
        rootLabel="Bundle"
        data={bundle}
        maxDepth={2}
        height={380}
        formatValue={kb}
      />
    </div>
  );
}
