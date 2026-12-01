"use client";

import { Avatar, AvatarFallback, avatarInitials } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { DataTable } from "./data-table";
import type { DataTableColumn } from "./data-table";

interface Invoice {
  id: string;
  customer: string;
  email: string;
  status: "paid" | "pending" | "overdue";
  amount: number;
  date: string;
}

const invoices: Invoice[] = [
  {
    id: "INV-2041",
    customer: "Acme Inc.",
    email: "billing@acme.com",
    status: "paid",
    amount: 4200,
    date: "2026-10-02",
  },
  {
    id: "INV-2040",
    customer: "Globex",
    email: "ap@globex.io",
    status: "pending",
    amount: 1280.5,
    date: "2026-09-30",
  },
  {
    id: "INV-2039",
    customer: "Initech",
    email: "finance@initech.co",
    status: "overdue",
    amount: 860,
    date: "2026-09-12",
  },
  {
    id: "INV-2038",
    customer: "Umbrella",
    email: "pay@umbrella.dev",
    status: "paid",
    amount: 12450,
    date: "2026-09-08",
  },
  {
    id: "INV-2037",
    customer: "Hooli",
    email: "ar@hooli.com",
    status: "paid",
    amount: 3100,
    date: "2026-09-01",
  },
  {
    id: "INV-2036",
    customer: "Stark Industries",
    email: "ops@stark.com",
    status: "pending",
    amount: 7725,
    date: "2026-08-27",
  },
  {
    id: "INV-2035",
    customer: "Wayne Enterprises",
    email: "billing@wayne.co",
    status: "paid",
    amount: 990,
    date: "2026-08-20",
  },
  {
    id: "INV-2034",
    customer: "Soylent",
    email: "money@soylent.io",
    status: "overdue",
    amount: 2040,
    date: "2026-08-14",
  },
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const statusVariant = { paid: "success", pending: "warning", overdue: "destructive" } as const;

const columns: DataTableColumn<Invoice>[] = [
  {
    id: "customer",
    header: "Customer",
    sortValue: (row) => row.customer,
    cell: (row) => (
      <div className="flex items-center gap-2.5">
        <Avatar size="sm">
          <AvatarFallback>{avatarInitials(row.customer)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-body-2-medium">{row.customer}</p>
          <p className="truncate text-caption-1-regular text-muted-foreground">{row.id}</p>
        </div>
      </div>
    ),
  },
  {
    id: "status",
    header: "Status",
    sortValue: (row) => row.status,
    cell: (row) => (
      <Badge size="sm" variant={statusVariant[row.status]} className="capitalize">
        {row.status}
      </Badge>
    ),
  },
  {
    id: "date",
    header: "Issued",
    hideOnMobile: true,
    sortValue: (row) => row.date,
    cell: (row) => <span className="text-muted-foreground">{day.format(new Date(row.date))}</span>,
  },
  {
    id: "amount",
    header: "Amount",
    align: "end",
    sortValue: (row) => row.amount,
    cell: (row) => money.format(row.amount),
  },
];

function remindAction() {
  return (
    <Button size="small" variant="secondary">
      Send reminder
    </Button>
  );
}

export function DataTableDemo() {
  return (
    <DataTable
      className="w-full"
      label="Invoices"
      rows={invoices}
      columns={columns}
      getRowId={(row) => row.id}
      searchText={(row) => `${row.customer} ${row.email} ${row.id}`}
      selectable
      selectionActions={remindAction}
      pageSize={5}
    />
  );
}
