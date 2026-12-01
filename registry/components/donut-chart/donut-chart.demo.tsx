import { DonutChart } from "./donut-chart";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function DonutChartDemo() {
  return (
    <div className="w-full max-w-lg rounded-xl border border-border bg-card p-5 shadow-xs">
      <p className="text-title-2-semibold">Cloud spend, September</p>
      <DonutChart
        className="mt-5"
        label="Cloud spend by service, September"
        totalLabel="Spend"
        formatValue={(value) => money.format(value)}
        data={[
          { label: "Compute", value: 18420 },
          { label: "Database", value: 9310 },
          { label: "Storage", value: 4870 },
          { label: "Bandwidth", value: 3260 },
          { label: "Other", value: 1140 },
        ]}
      />
    </div>
  );
}
