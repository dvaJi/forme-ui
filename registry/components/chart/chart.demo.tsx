import { ChartLegend, ChartTooltip } from "./chart";

const series = [
  { label: "Desktop", value: "5,310", color: "var(--chart-1)" },
  { label: "Mobile", value: "3,710", color: "var(--chart-2)" },
  { label: "Tablet", value: "940", color: "var(--chart-3)" },
];

export function ChartDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-start justify-center gap-4">
        <ChartTooltip title="Aug 18" rows={series} />
        <ChartTooltip title="Aug 18" indicator="line" rows={series.slice(0, 2)} />
      </div>
      <ChartLegend items={series} />
    </div>
  );
}
