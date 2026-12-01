import { Inbox, Plus } from "lucide-react";

import { Button } from "../button/button";
import { EmptyState } from "./empty-state";

export function EmptyStateDemo() {
  return (
    <EmptyState
      className="w-full max-w-lg"
      icon={<Inbox />}
      title="No projects yet"
      description="Projects group your deployments, environment variables and domains. Create one to get started."
      action={
        <>
          <Button size="small" leadingIcon={Plus}>
            New project
          </Button>
          <Button size="small" variant="secondary">
            Import from Git
          </Button>
        </>
      }
    />
  );
}
