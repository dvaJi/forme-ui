import { Treemap, type TreemapNode } from "./treemap";

// Monthly cloud spend: compute dominates, and inside it one service does.
const spend: TreemapNode[] = [
  {
    id: "compute",
    label: "Compute",
    children: [
      { id: "api", label: "API servers", value: 6840 },
      { id: "workers", label: "Background workers", value: 3120 },
      { id: "gpu", label: "GPU inference", value: 2460 },
      { id: "cron", label: "Scheduled jobs", value: 410 },
    ],
  },
  {
    id: "storage",
    label: "Storage",
    children: [
      { id: "objects", label: "Object storage", value: 2280 },
      { id: "snapshots", label: "Snapshots", value: 960 },
      { id: "archive", label: "Archive", value: 240 },
    ],
  },
  {
    id: "database",
    label: "Database",
    children: [
      { id: "primary", label: "Primary cluster", value: 2900 },
      { id: "replicas", label: "Read replicas", value: 1350 },
      { id: "cache", label: "Cache", value: 620 },
    ],
  },
  {
    id: "network",
    label: "Network",
    children: [
      { id: "egress", label: "Egress", value: 1480 },
      { id: "cdn", label: "CDN", value: 880 },
      { id: "lb", label: "Load balancers", value: 310 },
    ],
  },
  {
    id: "observability",
    label: "Observability",
    children: [
      { id: "logs", label: "Logs", value: 720 },
      { id: "metrics", label: "Metrics", value: 340 },
      { id: "traces", label: "Traces", value: 190 },
    ],
  },
];

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const compactDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function TreemapDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">Cloud spend, November</p>
      <p className="mt-1 text-body-regular text-foreground">
        Compute is half the bill. Select a tile to see why.
      </p>
      <Treemap
        className="mt-5"
        label="Cloud spend by service"
        rootLabel="All services"
        data={spend}
        height="clamp(240px, 56cqw, 380px)"
        formatValue={(value, context) =>
          context === "tile" ? compactDollars.format(value) : dollars.format(value)
        }
      />
    </div>
  );
}
