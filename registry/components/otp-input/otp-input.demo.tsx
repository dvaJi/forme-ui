"use client";

import { useState } from "react";

import { OtpInput } from "./otp-input";

export function OtpInputDemo() {
  const [status, setStatus] = useState<"idle" | "checking" | "ok" | "wrong">("idle");

  return (
    <div className="flex flex-col gap-8">
      <OtpInput
        label="Verification code"
        groupSize={3}
        description={status === "checking" ? "Checking…" : "Paste or type the code we sent you."}
        error={status === "wrong" ? "That code did not match. Try 424242." : undefined}
        success={status === "ok" ? "Verified." : undefined}
        onChange={() => setStatus("idle")}
        onComplete={(code) => {
          setStatus("checking");
          setTimeout(() => setStatus(code === "424242" ? "ok" : "wrong"), 600);
        }}
      />
      <OtpInput label="Card PIN" length={4} mask description="Four digits, hidden as you type." />
      <OtpInput
        label="Recovery key"
        length={6}
        mode="alphanumeric"
        groupSize={3}
        defaultValue="A7K"
      />
    </div>
  );
}
