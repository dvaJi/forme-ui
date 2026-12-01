"use client";

import { Eye, EyeOff, Lock, Mail, Search } from "lucide-react";
import { useState } from "react";

import { Input } from "./input";

export function InputDemo() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [handle, setHandle] = useState("ada");

  // Validated as it is typed, not on submit: an address that is wrong halfway
  // through is still wrong, and the message says what to do about it.
  const emailError =
    email.length > 0 && !email.includes("@")
      ? "Enter an address, like you@company.com."
      : undefined;

  return (
    <div className="flex flex-col gap-8">
      <div className="grid max-w-sm gap-4">
        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          leading={<Mail />}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
          reserveMessage
        />
        <Input
          label="Workspace"
          description="Lowercase letters, digits and dashes."
          value={handle}
          onChange={(event) => setHandle(event.target.value)}
          success={handle.length >= 3 && /^[a-z0-9-]+$/.test(handle)}
          reserveMessage
        />
      </div>

      <div className="grid max-w-sm gap-4">
        <Input
          label="Search components"
          placeholder="button, card, tabs"
          leading={<Search />}
          trailing={
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-caption-2-regular text-muted-foreground">
              ⌘K
            </kbd>
          }
        />
        <Input
          label="Password"
          type={visible ? "text" : "password"}
          leading={<Lock />}
          defaultValue="hunter2"
          trailing={
            <button
              type="button"
              onClick={() => setVisible((shown) => !shown)}
              aria-label="Show password"
              aria-pressed={visible}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          }
        />
      </div>

      <div className="grid max-w-sm gap-4">
        <Input
          label="Email"
          error="Enter an email address, like you@company.com."
          defaultValue="ada@"
        />
        <Input label="Email" error="That address is already in use." />
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <Input label="Medium" className="w-40" defaultValue="acme" />
        <Input label="Large" size="lg" className="w-40" defaultValue="acme" />
        <Input label="Disabled" className="w-40" disabled defaultValue="acme" />
        <Input label="Read only" className="w-40" readOnly defaultValue="acme" />
      </div>
    </div>
  );
}
