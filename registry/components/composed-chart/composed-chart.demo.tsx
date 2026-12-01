import { ComposedChart } from "./composed-chart";

// Signups each month against the plan for that month.
const signups = [
  { month: "Apr", organic: 420, paid: 260, target: 640 },
  { month: "May", organic: 480, paid: 310, target: 700 },
  { month: "Jun", organic: 510, paid: 290, target: 760 },
  { month: "Jul", organic: 590, paid: 340, target: 820 },
  { month: "Aug", organic: 640, paid: 410, target: 880 },
  { month: "Sep", organic: 720, paid: 450, target: 940 },
];

export function ComposedChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">Signups against plan</p>
      <p className="mt-1 text-body-regular text-foreground">
        Organic alone now covers three quarters of the target.
      </p>
      <ComposedChart
        className="mt-5"
        label="Organic and paid signups each month against the monthly target, April to September"
        data={signups}
        index="month"
        bars={[
          { key: "organic", label: "Organic" },
          { key: "paid", label: "Paid" },
        ]}
        lines={[{ key: "target", label: "Target" }]}
      />
    </div>
  );
}
