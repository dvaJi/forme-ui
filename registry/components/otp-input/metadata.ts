import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "otp-input",
  title: "OTP Input",
  description:
    "A one-time code field drawn as a box per character over one real input, so typing, paste, SMS autofill, Android keyboards and screen readers all just work. Overwrites in place, shakes on a wrong code, draws a check on a right one.",
  category: "inputs",
  tier: "free",
  keywords: ["otp", "one-time code", "verification code", "2fa", "pin input", "input otp", "pin"],
  entry: "./otp-input.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
