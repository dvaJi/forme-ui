import { HeatmapChart } from "./heatmap-chart";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hours = ["6am", "9am", "12pm", "3pm", "6pm", "9pm"];

// Deploys by weekday and time of day: busy mid-week mornings, quiet weekends.
const weekday = [6, 9, 11, 10, 7, 2, 1];
const hourly = [0.3, 1.4, 1.1, 1.2, 0.7, 0.2];
const deploys = days.flatMap((day, d) =>
  hours.map((hour, h) => ({
    day,
    hour,
    deploys: Math.round(weekday[d]! * hourly[h]! + ((d * 7 + h * 3) % 4)),
  })),
);

export function HeatmapChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">Deploys, last 30 days</p>
      <p className="mt-1 text-body-regular text-foreground">Most ship mid-week, before lunch.</p>
      <HeatmapChart
        className="mt-5"
        label="Deploys by weekday and time of day over the last 30 days"
        data={deploys}
        x="hour"
        y="day"
        value="deploys"
        columns={hours}
        rows={days}
        showValues
      />
    </div>
  );
}
