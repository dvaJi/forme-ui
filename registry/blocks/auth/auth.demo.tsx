import { Button } from "../../components/button/button";

import {
  AppleIcon,
  AuthDescription,
  AuthDivider,
  AuthField,
  ForgotPasswordLink,
  AuthLink,
  AuthLogo,
  AuthTitle,
  GitHubIcon,
  GoogleIcon,
  PasswordInput,
} from "./auth";

export function AuthDemo() {
  return (
    <div className="mx-auto grid w-full max-w-sm gap-6">
      <div className="grid justify-items-center gap-4 text-center">
        <AuthLogo />
        <div className="grid gap-1">
          <AuthTitle>Sign in to Acme</AuthTitle>
          <AuthDescription>Welcome back.</AuthDescription>
        </div>
      </div>

      <form className="grid gap-4">
        <AuthField label="Email" name="email" type="email" autoComplete="email" required />
        <PasswordInput label="Password" name="password" required action={<ForgotPasswordLink />} />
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
  );
}
