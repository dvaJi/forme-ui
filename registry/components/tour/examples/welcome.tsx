"use client";

import { Compass } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "../../button/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../dialog/dialog";
import { Tour } from "../tour";
import type { TourStep } from "../tour";

export function WelcomeExample() {
  const [offerOpen, setOfferOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const accepted = useRef(false);
  const usage = useRef<HTMLDivElement>(null);
  const upgrade = useRef<HTMLDivElement>(null);

  const steps: TourStep[] = [
    {
      target: usage,
      title: "Your usage",
      description: "How much of this month's quota you have used, updated hourly.",
    },
    {
      target: upgrade,
      title: "Need more room?",
      description: "Upgrade any time; the new limit applies straight away.",
      side: "right",
      radius: 12,
    },
  ];

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div ref={usage} className="grid gap-2 rounded-xl border border-border bg-card p-4 lit edge">
        <div className="flex items-baseline justify-between">
          <p className="text-body-medium">Requests</p>
          <p className="text-body-regular text-muted-foreground tnum">6,240 / 10,000</p>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted well">
          <div className="h-full w-full origin-left scale-x-[0.624] rounded-full bg-meter rtl:origin-right" />
        </div>
      </div>
      <div className="flex gap-2">
        <div ref={upgrade} className="flex">
          <Button variant="secondary" size="small">
            Upgrade
          </Button>
        </div>

        <Dialog
          open={offerOpen}
          onOpenChange={setOfferOpen}
          // Start only once the dialog has gone, so its focus return does not
          // race the tour's.
          onOpenChangeComplete={(open) => {
            if (open || !accepted.current) return;
            accepted.current = false;
            setTourOpen(true);
          }}
        >
          <DialogTrigger asChild>
            <Button variant="ghost" size="small" leadingIcon={Compass}>
              What's new
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Take a quick tour?</DialogTitle>
              <DialogDescription>
                Two stops, under a minute. You can leave at any point with Escape.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary">Not now</Button>
              </DialogClose>
              <Button
                variant="primary"
                onClick={() => {
                  accepted.current = true;
                  setOfferOpen(false);
                }}
              >
                Start tour
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tour steps={steps} open={tourOpen} onOpenChange={setTourOpen} />
    </div>
  );
}
