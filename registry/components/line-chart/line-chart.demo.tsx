import { LineChart } from "./line-chart";

// Weekly active users by platform over a quarter.
const usage = [
  { week: "Jul 7", desktop: 4120, mobile: 2380 },
  { week: "Jul 14", desktop: 4390, mobile: 2610 },
  { week: "Jul 21", desktop: 4250, mobile: 2940 },
  { week: "Jul 28", desktop: 4710, mobile: 3120 },
  { week: "Aug 4", desktop: 4980, mobile: 3060 },
  { week: "Aug 11", desktop: 4820, mobile: 3480 },
  { week: "Aug 18", desktop: 5310, mobile: 3710 },
  { week: "Aug 25", desktop: 5620, mobile: 3950 },
  { week: "Sep 1", desktop: 5480, mobile: 4290 },
  { week: "Sep 8", desktop: 5960, mobile: 4410 },
];

const compact = (value: number) =>
  value >= 1000 ? `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` : String(value);

export function LineChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">Weekly active users</p>
      <p className="mt-1 text-[1.75rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">
        10,370
      </p>
      <LineChart
        className="mt-5"
        label="Weekly active users on desktop and mobile, July to September"
        data={usage}
        index="week"
        variant="area"
        formatValue={compact}
        series={[
          { key: "desktop", label: "Desktop" },
          { key: "mobile", label: "Mobile" },
        ]}
      />
    </div>
  );
}
