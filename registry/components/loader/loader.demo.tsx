import { Loader } from "./loader";
import type { LoaderVariant } from "./loader";

const variants: LoaderVariant[] = [
  "ring",
  "dots",
  "bars",
  "wave",
  "orbit",
  "braille",
  "infinity",
  "sparkle",
];

export function LoaderDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <ul className="grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
        {variants.map((variant) => (
          <li
            key={variant}
            className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card lit edge py-5"
          >
            <Loader variant={variant} size={24} className="text-foreground" />
            <span className="font-mono text-caption-1-regular text-muted-foreground">
              {variant}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <p className="flex items-center gap-2 text-body-regular text-foreground">
          <Loader variant="dots" label="" />
          Saving draft
        </p>
        <p className="flex items-center gap-2 text-body-regular text-muted-foreground">
          <Loader variant="braille" label="" />
          Indexing 1,284 files
        </p>
      </div>
    </div>
  );
}
