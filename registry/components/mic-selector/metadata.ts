import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "mic-selector",
  title: "Mic Selector",
  description:
    "A microphone picker that asks for permission first, so devices show by name rather than as blanks, then stays current as headsets are plugged in and out. Hands back a deviceId for getUserMedia.",
  category: "audio",
  tier: "free",
  keywords: [
    "microphone",
    "input device",
    "audio input",
    "getUserMedia",
    "enumerateDevices",
    "permission",
    "settings",
  ],
  entry: "./mic-selector.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
