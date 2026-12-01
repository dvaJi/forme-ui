import type { ComponentProps, InputHTMLAttributes, ReactNode } from "react";

import { cn } from "../../lib/cn";

const field =
  "h-9 w-full rounded-md border border-control-border bg-card well px-3 text-body-regular text-foreground placeholder:text-text-disabled hover:border-control-border-hover focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive";

export interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /**
   * Sits on the label's row, at the far end: "Forgot password?". Outside the
   * label, so following the link never focuses the field.
   */
  action?: ReactNode;
  description?: ReactNode;
  /** A decorative icon inside the start of the field. */
  icon?: ReactNode;
  /** Keeps the label for screen readers but hides it, for a one-field form whose placeholder says it all. */
  hideLabel?: boolean;
  /** Sits inside the end of the field. Buttons are allowed. */
  trailing?: ReactNode;
}

export function AuthField({
  label,
  action,
  description,
  icon,
  hideLabel,
  trailing,
  className,
  id,
  name,
  ...props
}: AuthFieldProps) {
  // Server-safe: derived from the name rather than useId, so the field needs no
  // client boundary. Pass an id when two fields share a name on one page.
  const inputId = id ?? `auth-${name ?? label.toLowerCase().replaceAll(" ", "-")}`;
  const descriptionId = description ? `${inputId}-description` : undefined;

  return (
    <div className="grid gap-1.5">
      <div className={cn("flex items-baseline justify-between gap-3", hideLabel && "sr-only")}>
        <label htmlFor={inputId} className="text-body-medium">
          {label}
        </label>
        {action}
      </div>
      <div className="relative flex items-center">
        {icon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute start-2.5 text-muted-foreground [&_svg]:size-4"
          >
            {icon}
          </span>
        ) : null}
        <input
          id={inputId}
          name={name}
          aria-describedby={descriptionId}
          className={cn(field, icon && "ps-8.5", trailing && "pe-10", className)}
          {...props}
        />
        {trailing ? <span className="absolute end-1">{trailing}</span> : null}
      </div>
      {description ? (
        <p id={descriptionId} className="text-caption-1-regular text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}

/** The "Forgot password?" link that sits on a field's label row. */
export function AuthFieldAction({ className, children, ...props }: ComponentProps<"a">) {
  return (
    <a
      className={cn(
        "rounded-sm text-caption-1-regular text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}

/** The usual label-row action. Points at `/forgot-password`; change it to your route. */
export function ForgotPasswordLink(props: Omit<ComponentProps<"a">, "children">) {
  return (
    <AuthFieldAction href="/forgot-password" {...props}>
      Forgot password?
    </AuthFieldAction>
  );
}
