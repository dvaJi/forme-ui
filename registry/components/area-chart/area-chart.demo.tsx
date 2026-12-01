import { AreaChart } from "./area-chart";

const traffic = [
  { month: "Jan", visitors: 4200, signups: 820 },
  { month: "Feb", visitors: 5100, signups: 960 },
  { month: "Mar", visitors: 4800, signups: 1120 },
  { month: "Apr", visitors: 6900, signups: 1480 },
  { month: "May", visitors: 7400, signups: 1390 },
  { month: "Jun", visitors: 8800, signups: 1920 },
  { month: "Jul", visitors: 8200, signups: 2210 },
  { month: "Aug", visitors: 10400, signups: 2480 },
  { month: "Sep", visitors: 11900, signups: 2950 },
];

export function AreaChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 shadow-xs">
      <p className="text-caption-1-medium text-muted-foreground">Traffic, 2026</p>
      <p className="mt-1 text-[1.75rem] leading-none font-semibold tracking-[-0.03em]">11,900</p>
      <AreaChart
        className="mt-5"
        label="Monthly visitors and signups, January to September 2026"
        data={traffic}
        index="month"
        series={[
          { key: "visitors", label: "Visitors" },
          { key: "signups", label: "Signups" },
        ]}
      />
    </div>
  );
}
