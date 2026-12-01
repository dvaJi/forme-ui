import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "auth-2",
  title: "Sign in, split with testimonials",
  description:
    "A sign-in page beside a brand panel: a headline, a carousel of customer quotes and a rating line. The form takes email or username and a password, with Google, Apple and GitHub underneath and a small footer of links.",
  category: "authentication",
  tier: "free",
  keywords: ["login page", "sign in", "testimonials", "carousel", "split layout", "social proof"],
  entry: "./auth-2.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
