import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "confirm-button",
  title: "Confirm Button",
  description:
    "A destructive button that grows into its own confirmation on a spring, so the question appears where you are looking. Focus lands on Cancel, Esc or clicking away disarms it, and the confirm button shows a spinner while the action runs.",
  category: "motion",
  tier: "free",
  keywords: [
    "confirm button",
    "delete button",
    "morph",
    "inline confirmation",
    "destructive action",
  ],
  entry: "./confirm-button.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { ConfirmButton } from "@/components/forme/confirm-button/confirm-button";

<ConfirmButton question="Delete forme-web?" onConfirm={() => deleteProject(id)}>
  Delete
</ConfirmButton>`,
  guidance: {
    use: [
      "Everyday destructive actions — removing a row, revoking a token — where a dialog would cost a context switch.",
      "Rows and toolbars, where the question should appear exactly where the click was.",
    ],
    avoid: [
      "Anything irreversible at scale, like deleting an account: use a dialog that asks the person to type the name.",
      "Actions that are safe to undo. Do them at once and offer Undo in a toast instead of asking first.",
    ],
    accessibility: [
      "Focus moves to Cancel when it arms, so a second Enter never confirms by accident.",
      "Escape, or moving focus out of the group, disarms it without running anything.",
      "While `onConfirm` runs the confirm button is `aria-busy` and keeps its width, so focus and layout stay put.",
    ],
    motion: [
      "The button grows into the question in 150ms and shrinks back the same way; reduced motion makes both a cut.",
    ],
  },
} satisfies FormeMetadata;
