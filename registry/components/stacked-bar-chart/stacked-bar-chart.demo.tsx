import { StackedBarChart } from "./stacked-bar-chart";

// Monthly recurring revenue in thousands, by plan.
const revenue = [
  { month: "Apr", starter: 18, team: 42, business: 64 },
  { month: "May", starter: 19, team: 47, business: 71 },
  { month: "Jun", starter: 21, team: 51, business: 80 },
  { month: "Jul", starter: 20, team: 58, business: 86 },
  { month: "Aug", starter: 22, team: 63, business: 97 },
  { month: "Sep", starter: 24, team: 69, business: 112 },
];

const thousands = (value: number) => `$${value}k`;

export function StackedBarChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">MRR by plan</p>
      <p className="mt-1 text-[1.75rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">
        $205k
      </p>
      <StackedBarChart
        className="mt-5"
        label="Monthly recurring revenue by plan, April to September"
        data={revenue}
        index="month"
        formatValue={thousands}
        series={[
          { key: "starter", label: "Starter" },
          { key: "team", label: "Team" },
          { key: "business", label: "Business" },
        ]}
      />
    </div>
  );
}
