import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "toast",
  title: "Toast",
  description:
    "Stacked notifications you fire from anywhere with toast.success(), toast.error() or toast.promise(). They fan behind the newest one, expand on hover, take an undo action and swipe away. Mount one Toaster at the root.",
  category: "feedback",
  tier: "free",
  keywords: ["toast", "sonner", "notification", "snackbar", "toaster", "undo", "shadcn toast"],
  entry: "./toast.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Toaster, toast } from "@/components/forme/toast/toast";

// Once, near the root of the app:
<Toaster />

// Anywhere, even outside React:
toast.success("Invoice sent", { description: "acme@example.com" });`,
  guidance: {
    use: [
      "Confirming something that just happened, and offering Undo for it.",
      "Background results: a save that finished, an upload that failed with a Retry action.",
    ],
    avoid: [
      "Errors a person has to fix in a form — put those beside the field.",
      "Anything that must not be missed; toasts leave on their own after `timeout`, 5 seconds by default.",
    ],
    accessibility: [
      "Toasts are announced as they arrive, and the dismiss button is labelled.",
      "Hovering or focusing the stack expands it and holds every toast open, so each can be read and reached.",
    ],
    motion: [
      "Stacked toasts fan behind the newest one and spread out when the stack is hovered.",
      "Swipe down or right to dismiss.",
    ],
    responsive: [
      "Bottom-right and 22rem wide from `sm`; below that the stack spans the screen with a 1rem margin.",
    ],
  },
} satisfies FormeMetadata;
