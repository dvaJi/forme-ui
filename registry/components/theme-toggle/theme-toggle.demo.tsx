import { ThemeToggle } from "./theme-toggle";
import type { ThemeReveal } from "./theme-toggle";

const reveals: { reveal: ThemeReveal; label: string }[] = [
  { reveal: "circle", label: "Circle" },
  { reveal: "soft", label: "Soft edge" },
  { reveal: "shutter", label: "Shutter" },
  { reveal: "none", label: "Instant" },
];

export function ThemeToggleDemo() {
  return (
    <ul className="grid w-full max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
      {reveals.map(({ reveal, label }) => (
        <li
          key={reveal}
          className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card lit edge py-4"
        >
          <ThemeToggle reveal={reveal} />
          <span className="text-caption-1-regular text-muted-foreground">{label}</span>
        </li>
      ))}
    </ul>
  );
}
