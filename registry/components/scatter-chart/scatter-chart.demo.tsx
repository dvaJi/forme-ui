import { ScatterChart } from "./scatter-chart";

// Accounts by seats and monthly spend, split by plan.
const accounts = [
  { seats: 4, spend: 180, plan: "Team" },
  { seats: 7, spend: 260, plan: "Team" },
  { seats: 9, spend: 410, plan: "Team" },
  { seats: 12, spend: 390, plan: "Team" },
  { seats: 15, spend: 560, plan: "Team" },
  { seats: 18, spend: 610, plan: "Team" },
  { seats: 22, spend: 720, plan: "Team" },
  { seats: 20, spend: 1180, plan: "Business" },
  { seats: 28, spend: 1420, plan: "Business" },
  { seats: 34, spend: 1610, plan: "Business" },
  { seats: 41, spend: 2050, plan: "Business" },
  { seats: 47, spend: 2210, plan: "Business" },
  { seats: 55, spend: 2690, plan: "Business" },
  { seats: 62, spend: 2840, plan: "Business" },
];

const dollars = (value: number) => `$${value.toLocaleString("en-US")}`;

export function ScatterChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">Spend by seats</p>
      <p className="mt-1 text-body-regular text-foreground">
        Business accounts spend more per seat at every size.
      </p>
      <ScatterChart
        className="mt-5"
        label="Monthly spend against seats for Team and Business accounts"
        data={accounts}
        x="seats"
        y="spend"
        series="plan"
        xLabel="Seats"
        yLabel="Monthly spend"
        formatY={dollars}
        trend
      />
    </div>
  );
}
