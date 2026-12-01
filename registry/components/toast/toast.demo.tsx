"use client";

import { Button } from "../button/button";
import { toast } from "./toast";

// The site renders one <Toaster /> in its root layout, as your app should. A
// second one here would show every toast twice.
export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="small"
        variant="secondary"
        onClick={() =>
          toast.success("Invoice sent", { description: "INV-2041 was emailed to Acme Inc." })
        }
      >
        Success
      </Button>
      <Button
        size="small"
        variant="secondary"
        onClick={() =>
          toast("Project archived", {
            description: "forme-web is hidden from the dashboard.",
            action: { label: "Undo", onClick: () => toast.info("Restored forme-web") },
          })
        }
      >
        With undo
      </Button>
      <Button
        size="small"
        variant="secondary"
        onClick={() =>
          toast.error("Payment failed", {
            description: "The card ending 4242 was declined.",
          })
        }
      >
        Error
      </Button>
      <Button
        size="small"
        variant="secondary"
        onClick={() =>
          toast.promise(new Promise((resolve) => setTimeout(resolve, 1800)), {
            loading: { title: "Deploying…", description: "Building forme-web" },
            success: { title: "Deployed", description: "Live at forme.dev" },
            error: "The deploy failed",
          })
        }
      >
        Promise
      </Button>
    </div>
  );
}
