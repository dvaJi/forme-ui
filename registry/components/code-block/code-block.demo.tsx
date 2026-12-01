"use client";

import { useEffect, useState } from "react";

import { Button } from "../button/button";
import { CodeBlock } from "./code-block";

const source = `import { useState } from "react";

/** Counts up, and remembers where it got to. */
export function Counter({ start = 0 }: { start?: number }) {
  const [count, setCount] = useState(start);
  // Each press is one step, never a jump.
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Pressed {count} times
    </button>
  );
}`;

/** The block writes itself the way an agent streams a file. */
export function CodeBlockDemo() {
  const [shown, setShown] = useState(0);
  const streaming = shown < source.length;

  useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setShown((count) => Math.min(source.length, count + 6)), 30);
    return () => clearInterval(timer);
  }, [streaming]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <CodeBlock
        code={source.slice(0, shown)}
        language="tsx"
        filename="components/counter.tsx"
        streaming={streaming}
        highlightLines={[5]}
        maxHeight={260}
      />
      <CodeBlock
        code={"pnpm dlx @formeui/cli add code-block\n# then import it\nls components/"}
        language="bash"
        lineNumbers={false}
      />
      <Button variant="secondary" size="small" className="self-start" onClick={() => setShown(0)}>
        Write it again
      </Button>
    </div>
  );
}
