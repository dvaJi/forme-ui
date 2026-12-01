import type { ComponentProps } from "react";

import { Button } from "../../components/button/button";
import { cn } from "../../lib/cn";
import {
  AppleIcon,
  AuthDescription,
  AuthDivider,
  AuthField,
  ForgotPasswordLink,
  AuthLink,
  AuthLogo,
  AuthRating,
  AuthTitle,
  GitHubIcon,
  GoogleIcon,
  GridPattern,
  PasswordInput,
} from "../auth/auth";

import { TestimonialCarousel, type Testimonial } from "./testimonial-carousel";

export type { Testimonial } from "./testimonial-carousel";

export interface Auth2Props extends ComponentProps<"div"> {
  testimonials: Testimonial[];
  /** Where the form posts: a URL or a server action. */
  action?: ComponentProps<"form">["action"];
}

/**
 * Sign in beside a brand panel: a headline, a carousel of customer quotes and a
 * rating. The panel is the part to rewrite; the form is the part to wire up.
 * On a narrow container the panel steps aside.
 */
export function Auth2({ testimonials, action, className, ...props }: Auth2Props) {
  return (
    <div className={cn("@container min-h-svh bg-background text-foreground", className)} {...props}>
      <div className="grid min-h-[inherit] @4xl:grid-cols-2">
        <aside className="relative hidden flex-col items-center justify-center gap-10 overflow-hidden border-e border-border bg-muted py-12 @4xl:flex">
          <GridPattern />
          <div className="relative grid max-w-md justify-items-center gap-4 px-6 text-center">
            <AuthLogo>Acme</AuthLogo>
            <p className="text-4xl font-semibold tracking-tight text-balance">Access with trust</p>
            <p className="text-body-regular text-pretty text-muted-foreground">
              Give teams a calm, confident first touch before work begins. Secure access, backed by
              people who already use it.
            </p>
          </div>

          <TestimonialCarousel testimonials={testimonials} className="relative w-full" />

          <div className="relative grid justify-items-center gap-2 text-center">
            <div className="flex items-center gap-2 text-body-semibold">
              Excellent <AuthRating />
            </div>
            <p className="text-caption-1-regular text-muted-foreground">
              Trusted by 14,800+ founders building production software.
            </p>
          </div>
        </aside>

        <div className="flex flex-col px-4">
          <div className="flex flex-1 items-center justify-center py-12">
            <div className="grid w-full max-w-sm gap-6">
              <div className="grid justify-items-center gap-1 text-center">
                <AuthLogo className="mb-3 @4xl:hidden" />
                <AuthTitle>Welcome back</AuthTitle>
                <AuthDescription>Sign in with your workspace credentials.</AuthDescription>
              </div>

              <form action={action} className="grid gap-4">
                <AuthField
                  label="Email or username"
                  name="email"
                  placeholder="you@company.com"
                  autoComplete="username"
                  required
                />
                <PasswordInput
                  label="Password"
                  name="password"
                  placeholder="Enter your password"
                  required
                  action={<ForgotPasswordLink />}
                />
                <Button type="submit" className="w-full">
                  Sign in
                </Button>
              </form>

              <AuthDivider>Or continue with</AuthDivider>

              <div className="grid grid-cols-3 gap-3">
                <Button variant="secondary" leadingIcon={GoogleIcon}>
                  Google
                </Button>
                <Button variant="secondary" leadingIcon={AppleIcon}>
                  Apple
                </Button>
                <Button variant="secondary" leadingIcon={GitHubIcon}>
                  GitHub
                </Button>
              </div>

              <p className="text-center text-body-regular text-muted-foreground">
                Need an account? <AuthLink href="/sign-up">Sign up</AuthLink>
              </p>
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 py-6 text-caption-1-regular text-muted-foreground @4xl:justify-end">
            <span>© 2026 Acme</span>
            <a href="/terms" className="hover:text-foreground">
              Terms
            </a>
            <a href="/privacy" className="hover:text-foreground">
              Privacy
            </a>
            <a href="/help" className="hover:text-foreground">
              Help
            </a>
          </footer>
        </div>
      </div>
    </div>
  );
}
