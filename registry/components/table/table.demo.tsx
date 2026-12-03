"use client";

import { useState } from "react";

import { Badge } from "../badge/badge";
import { Table } from "./table";
import type { TableColumn } from "./table";

type Status = "on track" | "at risk" | "blocked";

interface Project extends Record<string, string | number> {
  id: string;
  name: string;
  owner: string;
  status: Status;
  budget: number;
}

const names = ["Atlas", "Beacon", "Cobalt", "Delta", "Ember", "Fjord", "Granite", "Harbor"];
const areas = ["billing", "search", "onboarding", "exports", "audit log", "mobile", "API", "SSO"];
const owners = ["Ana Ruiz", "Ben Okafor", "Chloe Martin", "Dev Patel", "Emi Sato", "Femi Ade"];
const statuses: Status[] = ["on track", "on track", "at risk", "on track", "blocked"];

// Deterministic, so the server and the client render the same thousand rows.
const seed: Project[] = Array.from({ length: 1000 }, (_, index) => ({
  id: `p-${index + 1}`,
  name: `${names[index % names.length]} ${areas[(index * 7) % areas.length]}`,
  owner: owners[(index * 5) % owners.length] ?? "",
  status: statuses[(index * 3) % statuses.length] ?? "on track",
  budget: 4000 + ((index * 7919) % 96) * 500,
}));

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const statusVariant = {
  "on track": "success",
  "at risk": "warning",
  blocked: "destructive",
} as const;

const initialColumns: TableColumn<Project>[] = [
  { key: "name", header: "Project", editable: true, width: "220px" },
  { key: "owner", header: "Owner", editable: true, width: "160px" },
  {
    key: "status",
    header: "Status",
    sortable: true,
    width: "130px",
    cell: (row) => (
      <Badge size="sm" variant={statusVariant[row.status]} className="capitalize">
        {row.status}
      </Badge>
    ),
  },
  {
    key: "budget",
    header: "Budget",
    sortable: true,
    align: "end",
    width: "120px",
    cell: (row) => money.format(row.budget),
  },
];

let created = 0;

// Module scope, so the table is not handed a new function on every render.
const rowId = (row: Project) => row.id;

export function TableDemo() {
  const [rows, setRows] = useState(seed);
  const [columns, setColumns] = useState(initialColumns);

  return (
    <Table
      className="w-full"
      label="Projects"
      rows={rows}
      columns={columns}
      getRowId={rowId}
      selectable
      resizable
      reorderable
      height={420}
      onCellEdit={(id, key, value) =>
        setRows((current) => current.map((row) => (row.id === id ? { ...row, [key]: value } : row)))
      }
      onColumnRename={(key, header) =>
        setColumns((current) =>
          current.map((column) => (column.key === key ? { ...column, header } : column)),
        )
      }
      onInsertRow={(id, position) =>
        setRows((current) => {
          const at = current.findIndex((row) => row.id === id) + (position === "after" ? 1 : 0);
          const fresh: Project = {
            id: `new-${++created}`,
            name: "",
            owner: "",
            status: "on track",
            budget: 0,
          };
          return current.toSpliced(at, 0, fresh);
        })
      }
      onDeleteRow={(id) => setRows((current) => current.filter((row) => row.id !== id))}
      onInsertColumn={(key, position) =>
        setColumns((current) => {
          const at =
            current.findIndex((column) => column.key === key) + (position === "after" ? 1 : 0);
          return current.toSpliced(at, 0, {
            key: `field-${++created}`,
            header: "Untitled",
            editable: true,
            width: "140px",
          });
        })
      }
      onDeleteColumn={(key) =>
        setColumns((current) => current.filter((column) => column.key !== key))
      }
    />
  );
}
