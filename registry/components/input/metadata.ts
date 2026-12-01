import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "input",
  title: "Input",
  description:
    "A text field with a real label, optional description, an error that is announced and wired up with aria-describedby, a success state that draws its own check, and room for an icon or a button on either side. Invalid and accepted states arrive with motion; sizes come from the same tokens as every other Forme surface.",
  category: "inputs",
  tier: "free",
  keywords: [
    "text field",
    "form input",
    "textbox",
    "field validation",
    "error message",
    "success state",
    "search input",
    "password field",
    "shadcn input",
  ],
  entry: "./input.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Input } from "@/components/forme/input/input";

<Input label="Email" type="email" description="We send the receipt here." />`,
  guidance: {
    use: [
      "A single line of text, with its label, its help text and its error in one component.",
      "A field whose validity is known as it is typed: pass `error` or `success` and the message and the icon follow.",
      "`reserveMessage` on a form that validates on submit, so the error does not push the button down when it appears.",
    ],
    avoid: [
      "Several lines of text; use a `Textarea`.",
      "A one-time code split into boxes; that is the `OtpInput`.",
      "A field with no visible label; the search box in a toolbar is the one exception, and it takes `aria-label` from its parent.",
    ],
    accessibility: [
      "`label` is required, and the help text and error share one `aria-describedby` slot, so only the message that is showing is read.",
      'An `error` sets `aria-invalid` and is announced with `role="alert"`; a success message is announced politely.',
      "`reserveMessage` keeps the space but not the text: an empty live region is not announced.",
    ],
    motion: [
      "The field shakes once when a new error arrives, and never on mount, so a server-rendered error does not flinch at paint.",
      "The message opens its own height on a spring when the line is not reserved, and only fades when it is.",
      "The success check condenses in from slightly under size and draws itself; reduced motion keeps the fade and drops the movement.",
    ],
  },
} satisfies FormeMetadata;
