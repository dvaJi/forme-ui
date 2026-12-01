import { RadarChart } from "./radar-chart";

// Two models scored out of 100 on the same five evaluations.
const models = [
  { model: "Model A", reasoning: 86, coding: 78, writing: 91, speed: 62, cost: 55 },
  { model: "Model B", reasoning: 72, coding: 88, writing: 70, speed: 90, cost: 84 },
];

export function RadarChartDemo() {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-5 lit edge">
      <p className="text-caption-1-medium text-muted-foreground">Evaluation scores</p>
      <p className="mt-1 text-body-regular text-foreground">
        A writes and reasons better; B is faster, cheaper and codes better.
      </p>
      <RadarChart
        className="mt-3"
        label="Scores out of 100 for two models across five evaluations"
        data={models}
        index="model"
        max={100}
        axes={[
          { key: "reasoning", label: "Reasoning" },
          { key: "coding", label: "Coding" },
          { key: "writing", label: "Writing" },
          { key: "speed", label: "Speed" },
          { key: "cost", label: "Cost" },
        ]}
      />
    </div>
  );
}
