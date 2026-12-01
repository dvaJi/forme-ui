"use client";

import { useState } from "react";

import { MultiSelect } from "./multi-select";

const frameworks = [
  { value: "next", label: "Next.js", group: "React" },
  { value: "remix", label: "React Router", group: "React" },
  { value: "astro", label: "Astro", group: "Islands" },
  { value: "qwik", label: "Qwik", group: "Islands" },
  { value: "nuxt", label: "Nuxt", group: "Vue" },
  { value: "vitepress", label: "VitePress", group: "Vue" },
  { value: "sveltekit", label: "SvelteKit", group: "Svelte" },
  { value: "solidstart", label: "SolidStart", group: "Solid" },
  { value: "angular", label: "Angular", group: "Other", disabled: true },
];

const people = [
  "Ada Lovelace",
  "Grace Hopper",
  "Alan Turing",
  "Katherine Johnson",
  "Edsger Dijkstra",
  "Barbara Liskov",
  "Donald Knuth",
  "Margaret Hamilton",
].map((name) => ({ value: name.toLowerCase().replace(/\s/g, "-"), label: name }));

export function MultiSelectDemo() {
  const [stack, setStack] = useState(["next", "astro"]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <MultiSelect
        label="Frameworks"
        options={frameworks}
        value={stack}
        onValueChange={setStack}
        placeholder="Search frameworks…"
        description="Type to filter. Backspace removes the last one."
      />
      <MultiSelect
        label="Reviewers"
        options={people}
        max={3}
        placeholder="Add up to three reviewers"
      />
    </div>
  );
}
