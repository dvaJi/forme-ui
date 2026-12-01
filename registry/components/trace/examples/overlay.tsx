import { Globe } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../dialog/dialog";
import { Trace, TraceDescription, TraceIcon, TraceItem, TraceRow, TraceTitle } from "../trace";

const SOURCES = [
  {
    title: "Prorations",
    host: "docs.stripe.com",
    excerpt:
      "When a customer changes plans mid-cycle, Stripe credits the unused time on the old price and charges the remaining time on the new one.",
  },
  {
    title: "Billing cycle anchors",
    host: "docs.stripe.com",
    excerpt:
      "The anchor decides when invoices are created. Upgrades keep it unless you reset it explicitly.",
  },
];

export function OverlayExample() {
  return (
    <Trace label="Sources" className="w-full max-w-md">
      {SOURCES.map((source) => (
        <TraceItem key={source.title}>
          <Dialog>
            {/* The row merges onto the trigger, so the whole line opens the dialog. */}
            <TraceRow asChild>
              <DialogTrigger>
                <TraceIcon>
                  <Globe />
                </TraceIcon>
                <TraceTitle>{source.title}</TraceTitle>
                <TraceDescription>{source.host}</TraceDescription>
              </DialogTrigger>
            </TraceRow>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{source.title}</DialogTitle>
                <DialogDescription>{source.host}</DialogDescription>
              </DialogHeader>
              <p className="text-body-2-regular text-muted-foreground">{source.excerpt}</p>
            </DialogContent>
          </Dialog>
        </TraceItem>
      ))}
    </Trace>
  );
}
