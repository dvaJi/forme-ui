import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "auth",
  title: "Auth",
  description:
    "The parts every Forme sign-in page is built from: a field with a label-row action, a password input with a show toggle, provider buttons, the divider, a testimonial and a row of customer marks. The numbered auth blocks are layouts of these; install this one to build your own.",
  category: "authentication",
  tier: "free",
  keywords: [
    "auth",
    "login form",
    "sign in",
    "password input",
    "social login",
    "oauth buttons",
    "forgot password",
  ],
  entry: "./auth.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
