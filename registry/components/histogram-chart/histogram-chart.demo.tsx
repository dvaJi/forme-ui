import { HistogramChart } from "./histogram-chart";

// API response times in milliseconds: a fast body and a long, slow tail. Generated
// from a fixed sequence rather than Math.random, so the server and client agree.
const latencies = Array.from({ length: 400 }, (_, position) => {
  const wave = Math.sin(position * 12.9898) * 43758.5453;
  const unit = wave - Math.floor(wave);
  const tail = position % 9 === 0 ? 180 * unit : 0;
  return Math.round(70 + 90 * unit * unit + tail);
});

const sorted = latencies.toSorted((a, b) => a - b);
const percentile = (share: number) => sorted[Math.floor((sorted.length - 1) * share)] ?? 0;
const median = percentile(0.5);
const p95 = percentile(0.95);

export function HistogramChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">Response time, last hour</p>
      <p className="mt-1 text-body-regular text-foreground">
        Half answer within {median} ms; one in twenty takes longer than {p95} ms.
      </p>
      <HistogramChart
        className="mt-5"
        label={`Distribution of ${latencies.length} API response times in milliseconds`}
        values={latencies}
        unit="Requests"
        formatValue={(value) => `${value} ms`}
        markers={[
          { value: median, label: "p50" },
          { value: p95, label: "p95" },
        ]}
      />
    </div>
  );
}
