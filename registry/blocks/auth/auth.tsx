import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";

export { AuthField, AuthFieldAction, ForgotPasswordLink } from "./auth-field";
export type { AuthFieldProps } from "./auth-field";
export { PasswordInput } from "./password-input";

/*
 * The parts every Forme sign-in page is built from. The numbered auth blocks are
 * layouts; this file is the vocabulary they share, so a field, a provider button
 * or a divider looks the same on every one of them.
 *
 *   <AuthLogo>Acme</AuthLogo>
 *   <AuthTitle>Sign in to Acme</AuthTitle>
 *   <form className="grid gap-4">
 *     <AuthField label="Email" name="email" type="email" />
 *     <PasswordInput label="Password" name="password" action={<AuthLink href="/forgot">…</AuthLink>} />
 *     <Button type="submit">Sign in</Button>
 *   </form>
 *   <AuthDivider>Or continue with</AuthDivider>
 *   <Button variant="secondary" leadingIcon={GoogleIcon}>Google</Button>
 */

/** The brand tile, with an optional wordmark beside it. Replace the glyph with your own mark. */
export function AuthLogo({
  className,
  children,
  size = "md",
  ...props
}: ComponentProps<"span"> & { size?: "md" | "lg" }) {
  return (
    <span
      data-slot="auth-logo"
      className={cn("inline-flex items-center gap-2.5 text-body-semibold", className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid shrink-0 place-items-center bg-mark text-primary-foreground",
          size === "lg" ? "size-10 rounded-lg" : "size-8 rounded-md",
        )}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          className={size === "lg" ? "size-5" : "size-4"}
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        >
          <path d="M8 2.5 13.5 8 8 13.5 2.5 8 8 2.5Z" />
          <path d="M8 6 10 8 8 10 6 8 8 6Z" fill="currentColor" stroke="none" />
        </svg>
      </span>
      {children}
    </span>
  );
}

export function AuthTitle({ className, ...props }: ComponentProps<"h1">) {
  // The heading is the caller's own text, passed in as children.
  // oxlint-disable-next-line jsx-a11y/heading-has-content
  return <h1 className={cn("text-headline-semibold text-balance", className)} {...props} />;
}

export function AuthDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-body-regular text-muted-foreground", className)} {...props} />;
}

/** A link in the accent: "Sign up", "Request an invite", the legal links. */
export function AuthLink({ className, children, ...props }: ComponentProps<"a">) {
  return (
    <a
      className={cn(
        "rounded-sm text-body-medium text-brand-strong underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}

/** The small print under a form: terms, privacy, "by continuing you agree". */
export function AuthLegal({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-caption-1-regular text-balance text-muted-foreground [&_a]:text-caption-1-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4",
        className,
      )}
      {...props}
    />
  );
}

/** "Or continue with", between two hairlines. */
export function AuthDivider({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 text-caption-1-regular text-muted-foreground before:h-px before:flex-1 before:bg-border before:content-[''] after:h-px after:flex-1 after:bg-border after:content-['']",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/*
 * Provider marks. Single colour on purpose: they take the button's text colour,
 * so they work in both themes and under any accent. A provider whose brand
 * guidelines require the full-colour mark can swap the path in here.
 */

type IconProps = { className?: string; "aria-hidden"?: boolean | "true" };

export function GoogleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.96S8.78 6.26 12 6.26c1.83 0 3.06.78 3.76 1.45l2.57-2.47C16.68 3.7 14.55 2.75 12 2.75 6.9 2.75 2.75 6.9 2.75 12S6.9 21.25 12 21.25c5.34 0 8.88-3.75 8.88-9.04 0-.6-.07-1.07-.15-1.53Z" />
    </svg>
  );
}

export function AppleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.86-.76-1.47.02-2.83.86-3.59 2.17-1.53 2.66-.39 6.6 1.1 8.75.73 1.05 1.6 2.24 2.73 2.2 1.1-.05 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.83-1.22 1.18-2.4 1.2-2.46-.03-.01-2.3-.88-2.32-3.5ZM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.65-1.05 1.68-.92 2.67.97.08 1.96-.49 2.56-1.22Z" />
    </svg>
  );
}

export function GitHubIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2.25a9.75 9.75 0 0 0-3.08 19c.49.09.67-.21.67-.47v-1.66c-2.71.59-3.29-1.31-3.29-1.31-.44-1.13-1.08-1.43-1.08-1.43-.88-.6.07-.59.07-.59.98.07 1.5 1.01 1.5 1.01.87 1.49 2.28 1.06 2.84.81.09-.63.34-1.06.62-1.3-2.17-.25-4.44-1.08-4.44-4.82 0-1.07.38-1.94 1.01-2.62-.1-.25-.44-1.24.1-2.58 0 0 .82-.26 2.68 1a9.3 9.3 0 0 1 4.88 0c1.86-1.26 2.68-1 2.68-1 .54 1.34.2 2.33.1 2.58.63.68 1.01 1.55 1.01 2.62 0 3.75-2.28 4.57-4.45 4.81.35.3.66.9.66 1.81v2.69c0 .26.18.57.67.47A9.75 9.75 0 0 0 12 2.25Z" />
    </svg>
  );
}

/** Five stars, read as one rating rather than five images. */
export function AuthRating({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="img"
      aria-label="Rated 5 out of 5"
      className={cn("flex items-center gap-1 text-foreground", className)}
      {...props}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} viewBox="0 0 16 16" fill="currentColor" className="size-4">
          <path d="M8 1.5l1.9 4 4.35.5-3.22 2.96.87 4.29L8 11.1l-3.9 2.15.87-4.3L1.75 6l4.35-.5L8 1.5Z" />
        </svg>
      ))}
    </div>
  );
}

export interface AuthTestimonialProps extends Omit<ComponentProps<"figure">, "children"> {
  quote: ReactNode;
  name: string;
  /** What they do and where: "Co-founder, Northwind". */
  title: string;
  /** An image URL. Without one the initials stand in. */
  avatar?: string;
  rating?: boolean;
}

/** A quote, who said it, and an optional rating above. Centred; align it with `className`. */
export function AuthTestimonial({
  quote,
  name,
  title,
  avatar,
  rating = true,
  className,
  ...props
}: AuthTestimonialProps) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  return (
    <figure
      className={cn("flex max-w-md flex-col items-center gap-5 text-center", className)}
      {...props}
    >
      {rating ? <AuthRating /> : null}
      <blockquote className="text-2xl font-semibold tracking-tight text-balance">
        <p>“{quote}”</p>
      </blockquote>
      <figcaption className="flex items-center gap-3 text-start">
        {avatar ? (
          <img src={avatar} alt="" className="size-9 shrink-0 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-caption-1-semibold text-accent-foreground"
          >
            {initials}
          </span>
        )}
        <span className="grid">
          <span className="text-body-medium">{name}</span>
          <span className="text-caption-1-regular text-muted-foreground">{title}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/*
 * Customer wordmarks. These are placeholders, set in type so they theme with
 * everything else; put your customers' real SVG marks here, in currentColor.
 */
const CUSTOMERS = [
  { name: "Northwind", glyph: "M3 13 8 3l5 10" },
  { name: "Lumen", glyph: "M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z" },
  { name: "Halcyon", glyph: "M2.5 8h11M8 2.5v11" },
  { name: "Parallel", glyph: "M5 2.5v11M11 2.5v11" },
  { name: "Kestrel", glyph: "M2.5 12.5 8 3.5l5.5 9h-11Z" },
  { name: "Outpost", glyph: "M3 3h10v10H3z" },
  { name: "Meridian", glyph: "M2.5 8a5.5 5.5 0 0 1 11 0" },
  { name: "Tidewater", glyph: "M2 9c2-2 4 2 6 0s4-2 6 0" },
] as const;

export function AuthLogos({
  count = 4,
  className,
  ...props
}: ComponentProps<"ul"> & { count?: number }) {
  return (
    <ul
      aria-label="Customers"
      className={cn("flex flex-wrap items-center gap-x-8 gap-y-4 text-muted-foreground", className)}
      {...props}
    >
      {CUSTOMERS.slice(0, count).map((customer) => (
        <li key={customer.name} className="flex items-center gap-1.5 text-body-semibold">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-4"
          >
            <path d={customer.glyph} />
          </svg>
          {customer.name}
        </li>
      ))}
    </ul>
  );
}

/*
 * Background textures for the brand side of a split page. Hairlines in the
 * border colour, so they recede in both themes and never compete with the form.
 */

export function GridPattern({ className, size = 56 }: { className?: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
    >
      <defs>
        <pattern id={`auth-grid-${size}`} width={size} height={size} patternUnits="userSpaceOnUse">
          <path d={`M${size} 0H0V${size}`} fill="none" stroke="var(--border)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#auth-grid-${size})`} />
    </svg>
  );
}

export function DotPattern({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
    >
      <defs>
        <pattern id="auth-dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.75" fill="var(--line)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#auth-dots)" />
    </svg>
  );
}
