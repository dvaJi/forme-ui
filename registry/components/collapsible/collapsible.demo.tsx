import {
  Collapsible,
  CollapsibleIndicator,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "./collapsible";

const FAQ = [
  {
    q: "Do I own the code after installing?",
    a: "Yes. Every Forme item is copied into your project as source. There is no runtime package, no version to track, and nothing to remove later — edit it like anything else you wrote.",
  },
  {
    q: "What happens when a component is updated?",
    a: "You pull the new source when you want it. Nothing updates underneath you, so a change you did not ask for can never break a page you shipped.",
  },
  {
    q: "Does it work with the App Router?",
    a: "Server components are the default; only the parts that need state carry a client boundary, and it sits as low in the tree as the behaviour allows.",
  },
];

export function CollapsibleDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Collapsible defaultOpen>
        <CollapsibleTrigger>
          Do I own the code after installing?
          <CollapsibleIndicator />
        </CollapsibleTrigger>
        <CollapsiblePanel className="text-body-2-regular text-muted-foreground">
          Yes. Every Forme item is copied into your project as source. There is no runtime package
          and nothing to remove later.
        </CollapsiblePanel>
      </Collapsible>

      <Collapsible>
        <CollapsibleTrigger>
          What happens when a component is updated?
          <CollapsibleIndicator />
        </CollapsibleTrigger>
        <CollapsiblePanel className="text-body-2-regular text-muted-foreground">
          You pull the new source when you want it. Nothing updates underneath you.
        </CollapsiblePanel>
      </Collapsible>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {FAQ.map((entry, index) => (
          <Collapsible key={entry.q} defaultOpen={index === 0}>
            <CollapsibleTrigger className="rounded-none border-b border-border px-4 py-3">
              {entry.q}
              <CollapsibleIndicator />
            </CollapsibleTrigger>
            <CollapsiblePanel innerClassName="px-4" className="border-b border-border">
              <p className="text-body-2-regular text-muted-foreground">{entry.a}</p>
            </CollapsiblePanel>
          </Collapsible>
        ))}
      </div>

      <Collapsible disabled>
        <CollapsibleTrigger>
          Disabled section
          <CollapsibleIndicator />
        </CollapsibleTrigger>
        <CollapsiblePanel className="text-body-2-regular text-muted-foreground">
          Never reached: the root is disabled.
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}
