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
  AuthTitle,
  GoogleIcon,
  PasswordInput,
} from "../auth/auth";

export interface Auth1Props extends ComponentProps<"div"> {
  /** The artwork on the right. Decorative, so it has no alt text. */
  image: string;
  /** Where the form posts: a URL or a server action. */
  action?: ComponentProps<"form">["action"];
}

/**
 * Sign in, with the form on the left and a framed image on the right. Below a
 * wide container the image steps aside and the form takes the page.
 *
 * Container queries rather than viewport breakpoints, so the page lays itself
 * out for the space it is given — a preview pane, a modal route, a full window.
 */
export function Auth1({ image, action, className, ...props }: Auth1Props) {
  return (
    <div className={cn("@container min-h-svh bg-background text-foreground", className)} {...props}>
      <div className="grid min-h-[inherit] @4xl:grid-cols-2">
        <div className="flex items-center justify-center px-4 py-12">
          <div className="grid w-full max-w-sm gap-6 animate-enter">
            <div className="grid justify-items-center gap-4 text-center">
              <AuthLogo />
              <div className="grid gap-1">
                <AuthTitle>Sign in to Acme</AuthTitle>
                <AuthDescription>Welcome back.</AuthDescription>
              </div>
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

            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" leadingIcon={GoogleIcon}>
                Google
              </Button>
              <Button variant="secondary" leadingIcon={AppleIcon}>
                Apple
              </Button>
            </div>

            <p className="text-center text-body-regular text-muted-foreground">
              Need an account? <AuthLink href="/sign-up">Sign up</AuthLink>
            </p>
          </div>
        </div>

        <div className="hidden p-4 @4xl:block @6xl:p-8">
          <img
            src={image}
            alt=""
            className="size-full rounded-xl border border-border object-cover"
          />
        </div>
      </div>
    </div>
  );
}
