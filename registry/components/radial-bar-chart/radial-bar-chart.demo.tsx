import { RadialBarChart } from "./radial-bar-chart";

// How much of each plan limit the workspace has used this month.
const limits = [
  { resource: "Seats", used: 82 },
  { resource: "Storage", used: 64 },
  { resource: "API calls", used: 47 },
  { resource: "Builds", used: 23 },
];

export function RadialBarChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">Plan usage</p>
      <p className="mt-1 text-body-regular text-foreground">Seats will run out first.</p>
      <RadialBarChart
        className="mt-3"
        label="Share of each plan limit used this month"
        data={limits}
        index="resource"
        value="used"
        max={100}
        formatValue={(value) => `${value}%`}
      />
    </div>
  );
}
