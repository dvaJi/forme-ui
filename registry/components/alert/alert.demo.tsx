"use client";

import { useState } from "react";

import { Button } from "../button/button";
import { Alert } from "./alert";

export function AlertDemo() {
  const [banner, setBanner] = useState(true);
  const [upgraded, setUpgraded] = useState(false);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert title="A new version of the registry is available">
        Run the install command again to pull the latest source into your project.
      </Alert>
      <Alert variant="success" title="Domain verified">
        forme.dev is live. Certificates renew automatically.
      </Alert>
      <Alert
        variant="warning"
        title="You are at 92% of your seat limit"
        action={
          <Button size="small" variant="secondary">
            Add seats
          </Button>
        }
      >
        New invitations will queue once the workspace is full.
      </Alert>
      <Alert variant="destructive" title="Payment failed">
        The card ending 4242 was declined. Update it to keep your plan.
      </Alert>

      {/* A message the reader can put away. The gap closes as it leaves. */}
      {banner ? null : (
        <Button size="small" variant="secondary" onClick={() => setBanner(true)}>
          Show the banner again
        </Button>
      )}
      <Alert
        variant="info"
        dismissible
        open={banner}
        onOpenChange={setBanner}
        title="Two-factor authentication is now available"
        action={
          <Button size="small" onClick={() => setUpgraded(true)}>
            {upgraded ? "Enabled" : "Turn on"}
          </Button>
        }
      >
        Protect your account with a code from your phone.
      </Alert>
    </div>
  );
}
