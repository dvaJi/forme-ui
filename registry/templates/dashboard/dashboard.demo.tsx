import { Dashboard } from "./dashboard";

export function DashboardDemo() {
  // Full bleed: the preview figure already draws the frame, so the dashboard
  // fills it to the edges like an app window — the negative margins cancel the
  // figure's padding, and the height is the window the template assumes. Every
  // list comes from the template's own defaults; pass props to replace them.
  return (
    <div data-frame="fill" className="-m-6 h-dvh min-h-[640px] sm:-m-8">
      <Dashboard />
    </div>
  );
}
