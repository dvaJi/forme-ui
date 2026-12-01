import { FileText, Search } from "lucide-react";

import { ToolResult } from "../tool-result";

// A tool whose output is not text: a custom kind takes its own icon and any
// children, here the documents a docs search returned.
const hits = [
  { title: "Proration on plan changes", path: "billing/proration.md", line: 14 },
  { title: "Invoice lifecycle", path: "billing/invoices.md", line: 3 },
  { title: "Annual plans and cycles", path: "billing/plans.md", line: 41 },
];

export function SearchResultsExample() {
  return (
    <ToolResult
      kind="custom"
      icon={<Search />}
      tool="search_docs"
      title="Searched the docs for “proration”"
      meta={`${hits.length} results`}
      status="success"
      defaultOpen
      className="w-full max-w-xl"
    >
      <ul className="flex flex-col gap-0.5 p-1.5">
        {hits.map((hit) => (
          <li key={hit.path}>
            <a
              href={`https://docs.example.com/${hit.path.replace(/\.md$/, "")}#L${hit.line}`}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 no-underline outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FileText aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate text-body-2-medium text-foreground">
                {hit.title}
              </span>
              <span className="shrink-0 font-mono text-caption-1-regular text-muted-foreground">
                {hit.path}:{hit.line}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </ToolResult>
  );
}
