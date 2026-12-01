import { ArrowRight, Sparkles } from "lucide-react";

import { MetalButton } from "./metal-button";

export function MetalButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <MetalButton>
        Get started
        <ArrowRight aria-hidden />
      </MetalButton>
      <MetalButton variant="primary">
        <Sparkles aria-hidden />
        Generate
      </MetalButton>
      <MetalButton size="small" disabled>
        Unavailable
      </MetalButton>
    </div>
  );
}
