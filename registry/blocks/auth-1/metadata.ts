import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "auth-1",
  title: "Sign in, split with image",
  description:
    "A sign-in page with the form on one side and a framed image on the other: email or username, a password with a show toggle and a forgot link, then Google and Apple. The image steps aside on narrow screens.",
  category: "authentication",
  tier: "free",
  keywords: ["login page", "sign in", "split layout", "auth page", "password", "social login"],
  entry: "./auth-1.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
