import { Gauge, ShieldCheck, Zap } from "lucide-react";

import { SpotlightCard } from "./spotlight-card";

const features = [
  { icon: Zap, title: "Edge functions", body: "Run code in 38 regions, 40 ms from everyone." },
  {
    icon: ShieldCheck,
    title: "Zero-trust access",
    body: "Every request signed, every secret rotated.",
  },
  { icon: Gauge, title: "Observability", body: "Traces, logs and metrics on one timeline." },
];

export function SpotlightCardDemo() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-3">
      {features.map(({ icon: Icon, title, body }) => (
        <SpotlightCard key={title} className="p-5">
          <span className="grid size-9 place-items-center rounded-xl border border-border bg-background text-brand">
            <Icon aria-hidden className="size-4" />
          </span>
          <p className="mt-4 text-title-2-semibold">{title}</p>
          <p className="mt-1 text-body-2-regular text-muted-foreground">{body}</p>
        </SpotlightCard>
      ))}
    </div>
  );
}
