import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "hold-button",
  title: "Hold Button",
  description:
    "Press and hold to confirm, with a fill that sweeps across while you hold and drains back if you let go early. For actions too serious for one click and too small for a dialog. Space and Enter hold it from the keyboard.",
  category: "buttons",
  tier: "free",
  keywords: ["hold to confirm", "long press", "press and hold", "destructive", "confirm button"],
  entry: "./hold-button.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { HoldButton } from "@/components/forme/hold-button/hold-button";

<HoldButton onConfirm={revokeKey} doneLabel="Revoked">
  Hold to revoke
</HoldButton>`,
  guidance: {
    use: [
      "Actions too serious for one click and too small for a dialog: revoking a key, ending a call for everyone.",
    ],
    avoid: [
      "Anything a person does often; holding for over a second every time gets old fast.",
      "Irreversible actions at scale, which deserve a dialog that asks for the name.",
    ],
    accessibility: [
      "Space and Enter hold it from the keyboard, and the instruction to hold is in its accessible description.",
    ],
    motion: [
      "A fill sweeps across for `duration`, 1200ms by default, and drains back if you let go early.",
    ],
  },
} satisfies FormeMetadata;
