"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "../../button/button";
import { FileDiff } from "../file-diff";
import type { FileDiffLine } from "../file-diff";

// A file that did not exist before: every line is added, numbered from 1.
const source = [
  'import { describe, expect, it } from "vitest";',
  "",
  'import { slugify } from "./slugify";',
  "",
  'describe("slugify", () => {',
  '  it("lowercases and joins words with dashes", () => {',
  '    expect(slugify("Hello World")).toBe("hello-world");',
  "  });",
  "",
  '  it("drops characters a URL cannot hold", () => {',
  '    expect(slugify("Q3: revenue & costs")).toBe("q3-revenue-costs");',
  "  });",
  "});",
];
const lines: FileDiffLine[] = source.map((content, index) => ({
  type: "added",
  newLine: index + 1,
  content,
}));

export function NewFileExample() {
  const [shown, setShown] = useState(0);
  const streaming = shown < lines.length;

  // Lines arrive as the agent writes them; when it is done the diff folds to
  // its header, which is all a finished file needs to say in a transcript.
  useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setShown((count) => count + 1), 220);
    return () => clearInterval(timer);
  }, [streaming]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <FileDiff
        file="lib/slugify.test.ts"
        language="ts"
        lines={lines.slice(0, shown)}
        streaming={streaming}
        collapseOnComplete
        copyText={source.join("\n")}
      />
      <Button
        variant="secondary"
        size="small"
        leadingIcon={RotateCcw}
        className="self-start"
        disabled={streaming}
        onClick={() => setShown(0)}
      >
        Write it again
      </Button>
    </div>
  );
}
