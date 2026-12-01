import { BarChart } from "./bar-chart";

const deploys = [
  { day: "Mon", production: 42, preview: 118 },
  { day: "Tue", production: 51, preview: 136 },
  { day: "Wed", production: 38, preview: 102 },
  { day: "Thu", production: 64, preview: 151 },
  { day: "Fri", production: 57, preview: 129 },
  { day: "Sat", production: 12, preview: 34 },
  { day: "Sun", production: 9, preview: 27 },
];

const revenue = [
  { quarter: "Q1", revenue: 182000 },
  { quarter: "Q2", revenue: 214000 },
  { quarter: "Q3", revenue: 267000 },
  { quarter: "Q4", revenue: 301000 },
];

const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
});

export function BarChartDemo() {
  return (
    <div className="grid w-full gap-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
        <p className="text-title-2-semibold">Deploys this week</p>
        <BarChart
          className="mt-4"
          label="Production and preview deploys per day this week"
          data={deploys}
          index="day"
          series={[
            { key: "production", label: "Production" },
            { key: "preview", label: "Preview" },
          ]}
        />
      </div>
      <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
        <p className="text-title-2-semibold">Revenue by quarter</p>
        <BarChart
          className="mt-4"
          label="Revenue by quarter, 2026"
          data={revenue}
          index="quarter"
          series={[{ key: "revenue", label: "Revenue" }]}
          formatValue={(value) => compact.format(value)}
        />
      </div>
    </div>
  );
}
