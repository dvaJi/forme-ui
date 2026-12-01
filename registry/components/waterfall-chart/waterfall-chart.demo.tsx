import { WaterfallChart } from "./waterfall-chart";

// How monthly recurring revenue moved over the quarter, in thousands.
const bridge = [
  { step: "Jul", amount: 182 },
  { step: "New", amount: 34 },
  { step: "Upsell", amount: 18 },
  { step: "Downsell", amount: -9 },
  { step: "Churn", amount: -20 },
];

export function WaterfallChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">MRR bridge, Q3</p>
      <p className="mt-1 text-[1.75rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">
        +$23k
      </p>
      <WaterfallChart
        className="mt-5"
        label="Monthly recurring revenue from July to September, through new business, upsell, downsell and churn"
        data={bridge}
        index="step"
        value="amount"
        total="Sep"
        formatValue={(value) => `$${value}k`}
      />
    </div>
  );
}
