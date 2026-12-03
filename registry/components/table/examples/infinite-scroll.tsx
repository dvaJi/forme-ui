"use client";

import { useState } from "react";

import { Table } from "../table";
import type { TableColumn } from "../table";

interface LogEvent {
  id: string;
  time: string;
  service: string;
  message: string;
  latency: number;
}

const services = ["api", "worker", "web", "billing", "search"];
const messages = [
  "GET /v1/projects 200",
  "Job export.csv finished",
  "Cache miss for session",
  "POST /v1/invoices 201",
  "Retrying webhook delivery",
  "Index rebuilt",
];
const PAGE = 40;
const LAST_PAGE = 6;

function page(number: number): LogEvent[] {
  return Array.from({ length: PAGE }, (_, offset) => {
    const index = number * PAGE + offset;
    const seconds = 86_400 - index * 17;
    return {
      id: `evt-${index}`,
      time: [seconds / 3600, (seconds / 60) % 60, seconds % 60]
        .map((part) => String(Math.floor(part)).padStart(2, "0"))
        .join(":"),
      service: services[(index * 3) % services.length] ?? "api",
      message: messages[(index * 5) % messages.length] ?? "",
      latency: 12 + ((index * 7919) % 480),
    };
  });
}

const columns: TableColumn<LogEvent>[] = [
  {
    key: "time",
    header: "Time",
    width: "110px",
    cell: (row) => <span className="font-mono text-muted-foreground">{row.time}</span>,
  },
  { key: "service", header: "Service", width: "110px" },
  { key: "message", header: "Message" },
  {
    key: "latency",
    header: "Latency",
    align: "end",
    width: "100px",
    cell: (row) => `${row.latency} ms`,
  },
];

// Module scope, so the table is not handed a new function on every render.
const rowId = (row: LogEvent) => row.id;

export function InfiniteScrollExample() {
  const [events, setEvents] = useState(() => page(0));
  const [loading, setLoading] = useState(false);
  const loaded = events.length / PAGE;

  function loadMore() {
    setLoading(true);
    // Stands in for a fetch of the next page.
    setTimeout(() => {
      setEvents((current) => [...current, ...page(current.length / PAGE)]);
      setLoading(false);
    }, 900);
  }

  return (
    <Table
      className="w-full"
      label="Events"
      rows={events}
      columns={columns}
      getRowId={rowId}
      rowHeight={40}
      height={360}
      loading={loading}
      onEndReached={loaded < LAST_PAGE ? loadMore : undefined}
    />
  );
}
