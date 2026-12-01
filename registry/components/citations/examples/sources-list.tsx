"use client";

import { TooltipProvider } from "../../tooltip/tooltip";
import { Citation, Citations, CitationStack } from "../citations";
import type { CitationSource } from "../citations";

const sources: CitationSource[] = [
  {
    title: "Passkeys overview",
    url: "https://passkeys.dev/docs/intro/what-are-passkeys/",
    domain: "passkeys.dev",
  },
  {
    title: "Web Authentication Level 3",
    url: "https://www.w3.org/TR/webauthn-3/",
    domain: "w3.org",
  },
  { title: "Phishing-resistant MFA", url: "https://www.cisa.gov/", domain: "cisa.gov" },
  {
    title: "Passkey support across platforms",
    url: "https://passkeys.dev/device-support/",
    domain: "passkeys.dev",
  },
];

export function SourcesListExample() {
  return (
    <TooltipProvider>
      <article className="flex w-full max-w-xl flex-col gap-3 text-body-regular text-foreground">
        {/* A research answer: the stack says at a glance how many places it drew on. */}
        <header className="flex items-center gap-2 text-caption-1-medium text-muted-foreground">
          <CitationStack sources={sources} />
          Drew on {sources.length} sources
        </header>
        <p>
          Passkeys are phishing-resistant by design
          <Citation index={1} source={sources[0]!} />: the credential is bound to your domain, so a
          look-alike site receives nothing it can replay
          <Citation index={2} source={sources[1]!} />. Security agencies now recommend them over
          one-time codes
          <Citation index={3} source={sources[2]!} />, and support is broad across platforms and
          password managers
          <Citation index={4} source={sources[3]!} />.
        </p>
        <Citations sources={sources} />
      </article>
    </TooltipProvider>
  );
}
