"use client";

import { CreditCard, FileText, LayoutGrid, LifeBuoy, Search, Settings, User } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { Button } from "../../components/button/button";

import {
  CommandMenu,
  CommandMenuEmpty,
  CommandMenuGroup,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuSeparator,
} from "./command-menu";
import { KbdGroup } from "../kbd/kbd";

/** Nothing to subscribe to: the platform cannot change without a reload. */
const subscribeNothing = () => () => {};
const applePlatform = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const alwaysFalse = () => false;

export function CommandMenuDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  const apple = useSyncExternalStore(subscribeNothing, applePlatform, alwaysFalse);

  // cmdk hands the item's `value` to `onSelect`, so one handler names the
  // command and closes the palette, the way a native command palette does.
  function run(value: string) {
    setLast(value);
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-3">
        {/* Labelled at every width: this is a page, not a crowded header, so
            there is no reason to collapse it to a bare icon. The shortcut and
            its hint only show where there is a keyboard to press them on. */}
        <Button
          variant="outline"
          leadingIcon={Search}
          aria-label="Search commands"
          onClick={() => setOpen(true)}
          className="group w-full justify-start pr-1.25 pl-3 sm:w-60 [&>span]:flex-1"
        >
          <span className="flex-1 truncate text-left">Search</span>
          <KbdGroup
            variant="pill"
            keys={[apple ? "⌘" : "Ctrl", "K"]}
            className="pointer-coarse:hidden"
          />
        </Button>
        {last ? (
          <p className="text-body-regular text-muted-foreground">
            Ran <span className="text-foreground">{last}</span>
          </p>
        ) : (
          <p className="text-body-regular text-muted-foreground pointer-coarse:hidden">
            Press ⌘K, or Ctrl K on Windows and Linux.
          </p>
        )}
      </div>

      <CommandMenu label="Command menu" open={open} onOpenChange={setOpen}>
        <CommandMenuInput placeholder="Type a command or search..." />

        <CommandMenuList>
          <CommandMenuEmpty>No commands found.</CommandMenuEmpty>

          <CommandMenuGroup heading="Go to">
            <CommandMenuItem
              value="overview"
              keywords={["home", "dashboard", "start"]}
              description="Everything at a glance"
              onSelect={run}
            >
              <LayoutGrid />
              Overview
            </CommandMenuItem>
            <CommandMenuItem
              value="deployments"
              keywords={["releases", "production"]}
              description="Releases and environments"
              onSelect={run}
            >
              <FileText />
              Deployments
            </CommandMenuItem>
            <CommandMenuItem
              value="settings"
              keywords={["preferences", "config"]}
              description="Preferences and keyboard"
              shortcut={["⌘", ","]}
              onSelect={run}
            >
              <Settings />
              Settings
            </CommandMenuItem>
          </CommandMenuGroup>

          <CommandMenuSeparator />

          <CommandMenuGroup heading="Account">
            <CommandMenuItem
              value="profile"
              keywords={["name", "email"]}
              description="Name, email and avatar"
              onSelect={run}
            >
              <User />
              Profile
            </CommandMenuItem>
            <CommandMenuItem
              value="billing"
              keywords={["invoice", "plan", "payment"]}
              description="Invoices and plan"
              shortcut={["⌘", "B"]}
              onSelect={run}
            >
              <CreditCard />
              Billing
            </CommandMenuItem>
            <CommandMenuItem
              value="support"
              keywords={["help", "contact"]}
              description="We reply within a day"
              onSelect={run}
            >
              <LifeBuoy />
              Contact support
            </CommandMenuItem>
          </CommandMenuGroup>
        </CommandMenuList>
      </CommandMenu>
    </div>
  );
}
