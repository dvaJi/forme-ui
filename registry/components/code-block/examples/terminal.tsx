import { RotateCcw, SquareTerminal } from "lucide-react";

import { CodeBlock } from "../code-block";

const log = `$ pnpm build
▲ Next.js 16.3.8
  Creating an optimized production build ...
✓ Compiled successfully in 8.2s
✓ Generating static pages (42/42)`;

// A terminal is a code block with a title instead of a file name, an icon of
// its own, and an action in the header beside copy.
export function TerminalExample() {
  return (
    <CodeBlock
      code={log}
      language="bash"
      title="Terminal"
      icon={<SquareTerminal />}
      lineNumbers={false}
      actions={
        <button
          type="button"
          aria-label="Run again"
          className="grid size-7 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <RotateCcw aria-hidden className="size-3.5" />
        </button>
      }
      className="w-full max-w-xl"
    />
  );
}
