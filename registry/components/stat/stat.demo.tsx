import { Stat } from "./stat";

export function StatDemo() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-3">
      <Stat
        label="Monthly recurring revenue"
        value="$48,290"
        delta={0.124}
        deltaLabel="vs last month"
        trend={[18, 22, 21, 27, 26, 31, 35, 34, 41, 46]}
      />
      <Stat
        label="Active workspaces"
        value="2,814"
        delta={0.038}
        deltaLabel="this week"
        trend={[40, 42, 41, 44, 43, 46, 45, 47]}
      />
      <Stat
        label="p95 latency"
        value="182 ms"
        delta={-0.21}
        invertDelta
        deltaLabel="since deploy"
        trend={[260, 255, 240, 248, 220, 205, 196, 182]}
      />
    </div>
  );
}
