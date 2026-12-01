"use client";

import { useState } from "react";

import { Badge } from "../badge/badge";
import { SortableList } from "./sortable-list";

interface Issue {
  id: string;
  title: string;
  key: string;
  priority: "Urgent" | "High" | "Normal";
}

const priorityVariant = { Urgent: "destructive", High: "warning", Normal: "neutral" } as const;

export function SortableListDemo() {
  const [issues, setIssues] = useState<Issue[]>([
    { id: "1", key: "FOR-128", title: "Calendar skips a day across DST", priority: "Urgent" },
    { id: "2", key: "FOR-131", title: "Data table loses selection on search", priority: "High" },
    { id: "3", key: "FOR-119", title: "Toast stack overlaps the dock on iPad", priority: "High" },
    { id: "4", key: "FOR-140", title: "Document the chart palette", priority: "Normal" },
  ]);

  return (
    <SortableList
      className="w-full max-w-md"
      label="Sprint priorities"
      items={issues}
      onReorder={setIssues}
      getId={(issue) => issue.id}
      getLabel={(issue) => issue.title}
      renderItem={(issue) => (
        <div className="flex items-center gap-3 pe-1">
          <div className="min-w-0 flex-1">
            <p className="truncate text-body-2-medium">{issue.title}</p>
            <p className="font-mono text-caption-2-regular text-muted-foreground">{issue.key}</p>
          </div>
          <Badge size="sm" variant={priorityVariant[issue.priority]}>
            {issue.priority}
          </Badge>
        </div>
      )}
    />
  );
}
