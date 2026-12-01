"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { AuthField, type AuthFieldProps } from "./auth-field";

/**
 * A password field with a show/hide toggle. The only part of a sign-in page that
 * needs state, so it is the only client component the auth blocks ship.
 *
 * The toggle is a real button with `aria-pressed` and a fixed label, so a screen
 * reader hears "Show password, toggle button, pressed" rather than a label that
 * changes under it.
 */
export function PasswordInput(props: Omit<AuthFieldProps, "type" | "trailing">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <AuthField
      autoComplete="current-password"
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          aria-label="Show password"
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
          className="grid size-7 place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Icon className="size-4" aria-hidden />
        </button>
      }
    />
  );
}
