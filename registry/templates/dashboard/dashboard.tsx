"use client";

import {
  ArrowRight,
  Bell,
  CheckCheck,
  Download,
  FileText,
  MoreHorizontal,
  Plus,
  ReceiptText,
  RotateCcw,
  Search,
  Send,
  Undo2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { ComponentProps } from "react";

import { AreaChart } from "../../components/area-chart/area-chart";
import { Avatar, AvatarFallback, avatarInitials } from "../../components/avatar/avatar";
import { Badge, type BadgeVariant } from "../../components/badge/badge";
import { Breadcrumb } from "../../components/breadcrumb/breadcrumb";
import { Button } from "../../components/button/button";
import { Card } from "../../components/card/card";
import {
  CommandMenu,
  CommandMenuEmpty,
  CommandMenuGroup,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
} from "../../components/command-menu/command-menu";
import { DataTable, type DataTableColumn } from "../../components/data-table/data-table";
import { DonutChart } from "../../components/donut-chart/donut-chart";

import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "../../components/dropdown/dropdown";
import { Sidebar, SidebarTrigger } from "../../components/sidebar/sidebar";
import { EmptyState } from "../../components/empty-state/empty-state";
import { Kbd } from "../../components/kbd/kbd";
import { NumberFlow } from "../../components/number-flow/number-flow";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "../../components/popover/popover";
import { Progress } from "../../components/progress/progress";
import { SegmentedControl } from "../../components/segmented-control/segmented-control";
import { Stat } from "../../components/stat/stat";
import {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "../../components/tabs/tabs";
import { ThemeToggle } from "../../components/theme-toggle/theme-toggle";
import { Timeline, TimelineItem } from "../../components/timeline/timeline";
import { cn } from "../../lib/cn";
import {
  DEFAULT_ACTIVITY,
  DEFAULT_CHANNELS,
  DEFAULT_KPIS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_ORDERS,
  DEFAULT_PAYOUT,
  DEFAULT_PLANS,
  DEFAULT_REVENUE,
  type DashboardActivity,
  type DashboardChannel,
  type DashboardKpi,
  type DashboardNotification,
  type DashboardOrder,
  type DashboardOrderStatus,
  type DashboardPayout,
  type DashboardPlan,
  type DashboardRevenueRow,
} from "./dashboard-data";
import { DashboardSidebar, NAV, type DashboardPage } from "./dashboard-sidebar";

export type {
  DashboardActivity,
  DashboardChannel,
  DashboardKpi,
  DashboardNotification,
  DashboardOrder,
  DashboardOrderStatus,
  DashboardPayout,
  DashboardPlan,
  DashboardRevenueRow,
} from "./dashboard-data";

export interface DashboardProps extends Omit<ComponentProps<"div">, "children"> {
  brand?: string;
  /** The other workspaces the switcher offers. The current one is `brand`. */
  workspaces?: readonly string[];
  user?: { name: string; email: string };
  kpis?: readonly DashboardKpi[];
  /**
   * The revenue series, oldest first. The range control takes the last 7 or 30
   * rows for those ranges and everything you pass for the full range — bring
   * ninety days and all three ranges work.
   */
  revenue?: readonly DashboardRevenueRow[];
  channels?: readonly DashboardChannel[];
  /** Paying accounts per plan, for the plan-mix ring. */
  plans?: readonly DashboardPlan[];
  /**
   * The invoices. Pass `onOrdersChange` with it to own the list; leave both out
   * and the dashboard keeps its own copy, so "mark as paid" and "refund" work in
   * a preview.
   */
  orders?: readonly DashboardOrder[];
  /** Called with the whole list after every change, including an undo. */
  onOrdersChange?: (orders: DashboardOrder[]) => void;
  activity?: readonly DashboardActivity[];
  notifications?: readonly DashboardNotification[];
  payout?: DashboardPayout;
  usage?: { used: number; limit: number };
}

const RANGES = [
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
  { value: "90d", label: "90d" },
] as const;

type Range = (typeof RANGES)[number]["value"];

const RANGE_DAYS: Record<Range, number | null> = { "7d": 7, "30d": 30, "90d": null };

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const compactMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const signedPercent = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

const statusVariant: Record<DashboardOrderStatus, BadgeVariant> = {
  Paid: "success",
  Pending: "warning",
  Failed: "destructive",
  Refunded: "neutral",
};

const iconButton =
  "relative grid size-9 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground";

const PAGE_TITLES: Record<DashboardPage, string> = {
  overview: "Overview",
  analytics: "Analytics",
  customers: "Customers",
  invoices: "Invoices",
  agents: "Agents",
  settings: "Settings",
};

type Notice = { id: number; message: string; undo?: () => void };

interface InvoiceHandlers {
  setStatus: (ids: readonly string[], status: DashboardOrderStatus, message: string) => void;
  notify: (message: string, undo?: () => void) => void;
}

/**
 * The invoice columns. A factory outside the component rather than a constant,
 * because the row menu needs the dashboard's handlers; rebuilt each render so a
 * menu never acts on a stale copy of the list.
 */
function invoiceColumns({ setStatus, notify }: InvoiceHandlers): DataTableColumn<DashboardOrder>[] {
  return [
    {
      id: "invoice",
      header: "Invoice",
      cell: (row) => (
        <span className="font-mono text-caption-1-regular text-muted-foreground">{row.id}</span>
      ),
      sortValue: (row) => row.id,
    },
    {
      id: "customer",
      header: "Customer",
      cell: (row) => (
        <span className="flex items-center gap-2.5">
          <Avatar size="sm">
            <AvatarFallback>{avatarInitials(row.customer)}</AvatarFallback>
          </Avatar>
          <span className="text-body-medium text-foreground">{row.customer}</span>
        </span>
      ),
      sortValue: (row) => row.customer,
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <Badge variant={statusVariant[row.status]}>{row.status}</Badge>,
      sortValue: (row) => row.status,
    },
    {
      id: "issued",
      header: "Issued",
      cell: (row) => (
        <time dateTime={row.issued} className="tnum text-caption-1-regular text-muted-foreground">
          {new Date(`${row.issued}T00:00`).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </time>
      ),
      sortValue: (row) => row.issued,
      hideOnMobile: true,
    },
    {
      id: "amount",
      header: "Amount",
      cell: (row) => (
        <span className="tnum text-body-medium text-foreground">{money.format(row.amount)}</span>
      ),
      sortValue: (row) => row.amount,
      align: "end",
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "end",
      cell: (row) => {
        const unpaid = row.status === "Pending" || row.status === "Failed";
        return (
          <Dropdown>
            <DropdownTrigger
              aria-label={`Actions for ${row.id}`}
              className="size-7 border-transparent bg-none px-0 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <MoreHorizontal aria-hidden className="size-4" />
            </DropdownTrigger>
            <DropdownContent align="end" className="w-48">
              {unpaid ? (
                <>
                  <DropdownItem
                    onClick={() => setStatus([row.id], "Paid", `${row.id} marked as paid.`)}
                  >
                    <CheckCheck aria-hidden className="size-4" />
                    Mark as paid
                  </DropdownItem>
                  <DropdownItem onClick={() => notify(`Reminder sent to ${row.customer}.`)}>
                    <Send aria-hidden className="size-4" />
                    Send reminder
                  </DropdownItem>
                </>
              ) : null}
              <DropdownItem onClick={() => notify(`Downloading ${row.id}.pdf…`)}>
                <Download aria-hidden className="size-4" />
                Download PDF
              </DropdownItem>
              {row.status === "Paid" ? (
                <>
                  <DropdownSeparator />
                  <DropdownItem
                    destructive
                    onClick={() =>
                      setStatus(
                        [row.id],
                        "Refunded",
                        `${money.format(row.amount)} refunded to ${row.customer}.`,
                      )
                    }
                  >
                    <RotateCcw aria-hidden className="size-4" />
                    Refund
                  </DropdownItem>
                </>
              ) : null}
            </DropdownContent>
          </Dropdown>
        );
      },
    },
  ];
}

function bulkActions(orders: readonly DashboardOrder[], handlers: InvoiceHandlers) {
  return (ids: string[]) => <BulkActions ids={ids} orders={orders} {...handlers} />;
}

function BulkActions({
  ids,
  orders,
  setStatus,
  notify,
}: InvoiceHandlers & { ids: readonly string[]; orders: readonly DashboardOrder[] }) {
  const unpaid = orders.filter(
    (order) => ids.includes(order.id) && order.status !== "Paid" && order.status !== "Refunded",
  );
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="secondary"
        size="small"
        leadingIcon={Send}
        disabled={unpaid.length === 0}
        onClick={() => notify(`${unpaid.length} reminder${unpaid.length === 1 ? "" : "s"} sent.`)}
      >
        Remind
      </Button>
      <Button
        variant="secondary"
        size="small"
        leadingIcon={CheckCheck}
        disabled={unpaid.length === 0}
        onClick={() =>
          setStatus(
            unpaid.map((order) => order.id),
            "Paid",
            `${unpaid.length} invoice${unpaid.length === 1 ? "" : "s"} marked as paid.`,
          )
        }
      >
        Mark paid
      </Button>
    </div>
  );
}

/**
 * A full application screen: navigation, search, notifications, the metric row,
 * the revenue chart, channels and plan mix, the invoice table and the activity
 * feed — the parts every product rebuilds, wired to each other and to the
 * tokens.
 *
 * **It works with no props.** Every list has a believable default in
 * `dashboard-data.ts`; pass your own to replace it. Every number is
 * preformatted by you, and the range control slices the revenue series you pass
 * rather than fetching its own.
 *
 * **One door for invoices.** Marking paid, refunding and the bulk actions all
 * go through `commitOrders`, which updates the list, reports it through
 * `onOrdersChange` and offers Undo — so there is no confirm dialog anywhere.
 *
 * **Responsive by container.** The sidebar is a rail once the dashboard itself
 * is wide enough, not the window, so it behaves the same full screen or framed
 * in a docs page. The header's button collapses the rail to its icons; below
 * the breakpoint, the same button opens the navigation as a sheet.
 *
 * Search opens with `/` rather than Ctrl K, so it never fights a host page's
 * own palette; change `isSearchKey` if your app owns Ctrl K.
 */
export function Dashboard({
  brand = "Acme Inc",
  workspaces = ["Acme Inc", "Acme Labs", "Northwind"],
  user = { name: "Ada Kim", email: "ada@acme.inc" },
  kpis = DEFAULT_KPIS,
  revenue = DEFAULT_REVENUE,
  channels = DEFAULT_CHANNELS,
  plans = DEFAULT_PLANS,
  orders: ordersProp,
  onOrdersChange,
  activity = DEFAULT_ACTIVITY,
  notifications: notificationsProp = DEFAULT_NOTIFICATIONS,
  payout = DEFAULT_PAYOUT,
  usage = { used: 4120, limit: 5000 },
  className,
  ...props
}: DashboardProps) {
  const [range, setRange] = useState<Range>("30d");
  const [page, setPage] = useState<DashboardPage>("overview");
  const [workspace, setWorkspace] = useState(brand);
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [internalOrders, setInternalOrders] = useState<readonly DashboardOrder[]>(
    ordersProp ?? DEFAULT_ORDERS,
  );
  const [notifications, setNotifications] = useState(notificationsProp);
  const orders = (onOrdersChange ? ordersProp : undefined) ?? internalOrders;

  // --- Notice: the in-block toast. Lives inside the frame, never on the page.
  const [notice, setNotice] = useState<Notice | null>(null);
  const [noticePaused, setNoticePaused] = useState(false);
  function notify(message: string, undo?: () => void) {
    // A fresh id restarts the timer and the entrance, even for a repeated message.
    setNotice((previous) => ({ id: (previous?.id ?? 0) + 1, message, undo }));
  }

  useEffect(() => {
    // Restarts for every new message; holds while hovered or focused, so a
    // reader reaching for Undo never has it vanish under the pointer.
    if (!notice || noticePaused) return;
    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice, noticePaused]);

  // --- Orders: the one door.
  function commitOrders(next: readonly DashboardOrder[], message: string) {
    const previous = orders;
    setInternalOrders(next);
    onOrdersChange?.([...next]);
    notify(message, () => {
      setInternalOrders(previous);
      onOrdersChange?.([...previous]);
      notify("Change undone.");
    });
  }

  function setStatus(ids: readonly string[], status: DashboardOrderStatus, message: string) {
    commitOrders(
      orders.map((order) => (ids.includes(order.id) ? { ...order, status } : order)),
      message,
    );
  }

  // --- Search: `/` opens it, unless the reader is typing somewhere.
  useEffect(() => {
    function isSearchKey(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return false;
      const target = event.target as HTMLElement | null;
      return !target?.closest("input, textarea, select, [contenteditable='true']");
    }
    function onKeyDown(event: KeyboardEvent) {
      if (!isSearchKey(event)) return;
      event.preventDefault();
      setSearchOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function navigate(next: DashboardPage) {
    setPage(next);
    setNavOpen(false);
  }

  // --- Revenue: the selected window and the one before it, for the delta.
  const rows = useMemo(() => {
    const days = RANGE_DAYS[range];
    return days ? revenue.slice(-days) : revenue;
  }, [revenue, range]);

  const total = rows.reduce((sum, row) => sum + row.revenue, 0);
  const days = RANGE_DAYS[range];
  const previousRows = days ? revenue.slice(-days * 2, -days) : [];
  const previousTotal = previousRows.reduce((sum, row) => sum + row.revenue, 0);
  const change =
    days && previousRows.length === days && previousTotal > 0
      ? total / previousTotal - 1
      : undefined;

  const pending = orders.filter((order) => order.status === "Pending").length;
  const outstanding = orders
    .filter((order) => order.status === "Pending" || order.status === "Failed")
    .reduce((sum, order) => sum + order.amount, 0);
  const unread = notifications.filter((entry) => entry.unread).length;
  const widest = Math.max(1, ...channels.map((channel) => channel.sessions));
  const PageIcon = NAV.find((item) => item.id === page)?.icon ?? ReceiptText;

  const handlers: InvoiceHandlers = { setStatus, notify };
  const columns = invoiceColumns(handlers);

  const invoiceTable = (
    <DataTable
      rows={orders}
      columns={columns}
      getRowId={(row) => row.id}
      label="Invoices"
      searchText={(row) => `${row.id} ${row.customer} ${row.status}`}
      pageSize={page === "invoices" ? 10 : 5}
      selectable
      selectionActions={bulkActions(orders, handlers)}
      empty={
        <EmptyState
          className="border-0 py-8"
          icon={<ReceiptText />}
          title="No invoices match"
          description="Try another name, invoice number or status."
        />
      }
    />
  );

  const sidebar = (
    <DashboardSidebar
      workspaces={workspaces}
      workspace={workspace}
      onWorkspaceChange={(next) => {
        setWorkspace(next);
        setNavOpen(false);
        notify(`Switched to ${next}.`);
      }}
      user={user}
      page={page}
      onNavigate={navigate}
      pending={pending}
      usage={usage}
      onAction={(message) => {
        setNavOpen(false);
        notify(message);
      }}
    />
  );

  return (
    <div
      data-slot="dashboard"
      className={cn(
        "@container/dash relative flex h-full min-h-0 w-full overflow-hidden bg-background text-foreground",
        className,
      )}
      {...props}
    >
      <Sidebar sidebar={sidebar} sheetOpen={navOpen} onSheetOpenChange={setNavOpen}>
        <div className="@container/main flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3 @lg/main:gap-3 @lg/main:px-6">
            <SidebarTrigger className="size-9" />

            <Breadcrumb
              className="hidden @2xl/main:block"
              items={[{ label: workspace, href: "#" }, { label: PAGE_TITLES[page] }]}
            />

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-keyshortcuts="/"
              className="flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md border border-button-secondary bg-button-secondary px-3 text-body-regular text-muted-foreground hover:border-control-border-hover/60 @2xl/main:ms-auto @2xl/main:max-w-72 @2xl/main:flex-none @2xl/main:w-72"
            >
              <Search aria-hidden className="size-4 shrink-0" />
              <span className="truncate">Search…</span>
              <Kbd className="ms-auto hidden @lg/main:inline-flex">/</Kbd>
            </button>

            <div className="flex items-center gap-1">
              <ThemeToggle className={iconButton} />
              <Popover>
                <PopoverTrigger
                  aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
                  className={iconButton}
                >
                  <Bell aria-hidden className="size-4" />
                  {unread ? (
                    <span
                      aria-hidden
                      className="absolute end-2 top-2 size-2 rounded-full bg-destructive ring-2 ring-background"
                    />
                  ) : null}
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0">
                  <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                    <PopoverTitle className="text-body-semibold">Notifications</PopoverTitle>
                    {unread ? (
                      <button
                        type="button"
                        onClick={() =>
                          setNotifications((list) =>
                            list.map((entry) => ({ ...entry, unread: false })),
                          )
                        }
                        className="cursor-pointer text-caption-1-medium text-brand-strong hover:underline"
                      >
                        Mark all read
                      </button>
                    ) : null}
                  </div>
                  {notifications.length ? (
                    <ul className="max-h-80 overflow-y-auto p-1.5">
                      {notifications.map((entry) => (
                        <li key={entry.id}>
                          <button
                            type="button"
                            aria-label={`${entry.title}, ${entry.time}${entry.unread ? ", unread" : ""}`}
                            onClick={() =>
                              setNotifications((list) =>
                                list.map((item) =>
                                  item.id === entry.id ? { ...item, unread: false } : item,
                                ),
                              )
                            }
                            className="flex w-full cursor-pointer items-start gap-3 rounded-md px-2.5 py-2 text-start hover:bg-accent"
                          >
                            <span
                              aria-hidden
                              className={cn(
                                "mt-1.5 size-2 shrink-0 rounded-full",
                                entry.unread ? "bg-brand" : "bg-transparent",
                              )}
                            />
                            <span className="grid min-w-0 flex-1 gap-0.5">
                              <span
                                className={cn(
                                  "text-body-2-regular",
                                  entry.unread ? "text-foreground" : "text-muted-foreground",
                                )}
                              >
                                {entry.title}
                              </span>
                              <span className="text-caption-2-regular text-text-tertiary">
                                {entry.time}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-4 py-8 text-center text-body-2-regular text-muted-foreground">
                      You're all caught up.
                    </p>
                  )}
                </PopoverContent>
              </Popover>
            </div>
          </header>

          <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto scrollbar-gutter-stable p-4 @lg/main:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-headline-semibold text-foreground">{PAGE_TITLES[page]}</h1>
                <p className="mt-1 text-caption-1-regular text-muted-foreground">
                  {page === "invoices"
                    ? `${orders.length} invoices · ${money.format(outstanding)} outstanding`
                    : "Updated 4 minutes ago · refreshes every 15 minutes"}
                </p>
              </div>
              {page === "overview" || page === "invoices" ? (
                <div className="flex items-center gap-2">
                  <Dropdown>
                    <DropdownTrigger>
                      <Download aria-hidden className="size-4" />
                      Export
                    </DropdownTrigger>
                    <DropdownContent align="end" className="w-44">
                      <DropdownItem onClick={() => notify("Exporting invoices as CSV…")}>
                        <FileText aria-hidden className="size-4" />
                        CSV
                      </DropdownItem>
                      <DropdownItem onClick={() => notify("Exporting the overview as PDF…")}>
                        <FileText aria-hidden className="size-4" />
                        PDF report
                      </DropdownItem>
                    </DropdownContent>
                  </Dropdown>
                  <Button leadingIcon={Plus} onClick={() => notify("Draft report created.")}>
                    New report
                  </Button>
                </div>
              ) : null}
            </div>

            {page === "overview" ? (
              <>
                <section
                  aria-label="Key metrics"
                  className="grid grid-cols-1 gap-4 @md/main:grid-cols-2 @4xl/main:grid-cols-4"
                >
                  {kpis.map((kpi) => (
                    <Stat
                      key={kpi.id}
                      label={kpi.label}
                      value={kpi.value}
                      delta={kpi.delta}
                      invertDelta={kpi.invertDelta ?? false}
                      deltaLabel={kpi.deltaLabel}
                      trend={kpi.trend}
                    />
                  ))}
                </section>

                <section className="grid grid-cols-1 gap-4 @3xl/main:grid-cols-3">
                  <Card className="p-0 @3xl/main:col-span-2">
                    <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
                      <div>
                        <h2 className="text-body-semibold text-foreground">Revenue</h2>
                        <p className="mt-1 flex items-baseline gap-2">
                          <NumberFlow
                            value={total}
                            text={compactMoney.format(total)}
                            duration={400}
                            className="text-title-1-semibold text-foreground"
                          />
                          {change !== undefined ? (
                            <Badge size="sm" variant={change >= 0 ? "success" : "destructive"}>
                              {signedPercent.format(change)}
                            </Badge>
                          ) : null}
                          <span className="text-caption-1-regular text-muted-foreground">
                            {change !== undefined ? "vs previous period" : "this period"}
                          </span>
                        </p>
                      </div>
                      <SegmentedControl
                        size="sm"
                        label="Date range"
                        options={RANGES}
                        value={range}
                        onValueChange={(next) => setRange(next as Range)}
                      />
                    </div>
                    <div className="px-2 pt-4 pb-2">
                      <AreaChart
                        data={rows}
                        index="date"
                        series={[
                          { key: "revenue", label: "Revenue" },
                          { key: "expansion", label: "Expansion" },
                        ]}
                        label="Daily revenue and expansion"
                        height={248}
                        formatValue={(value) => money.format(Math.round(value))}
                      />
                    </div>
                  </Card>

                  <Card className="p-0">
                    <Tabs defaultValue="channels" className="gap-0">
                      <div className="px-5 pt-4">
                        <TabsList aria-label="Audience">
                          <TabsIndicator />
                          <TabsTrigger value="channels">Channels</TabsTrigger>
                          <TabsTrigger value="plans">Plans</TabsTrigger>
                        </TabsList>
                      </div>
                      <TabsContent value="channels" className="flex flex-col gap-3 px-5 py-4">
                        <p className="text-caption-1-regular text-muted-foreground">
                          Sessions · last 30 days
                        </p>
                        {channels.map((channel) => (
                          <div key={channel.name} className="flex items-center gap-3">
                            <span className="w-28 shrink-0 truncate text-body-2-regular text-foreground">
                              {channel.name}
                            </span>
                            <span className="well h-2 flex-1 overflow-hidden rounded-full bg-muted">
                              <span
                                className="block h-full rounded-full bg-meter"
                                style={{
                                  width: `${Math.round((channel.sessions / widest) * 100)}%`,
                                }}
                              />
                            </span>
                            <span className="w-14 shrink-0 text-end text-caption-1-medium tnum text-muted-foreground">
                              {channel.sessions.toLocaleString("en-US")}
                            </span>
                          </div>
                        ))}
                        <p className="border-t border-border pt-3 text-caption-1-regular text-text-tertiary tnum">
                          {channels
                            .reduce((sum, channel) => sum + channel.sessions, 0)
                            .toLocaleString("en-US")}{" "}
                          sessions total
                        </p>
                      </TabsContent>
                      <TabsContent value="plans" className="px-5 py-4">
                        <DonutChart
                          data={plans}
                          label="Paying accounts by plan"
                          totalLabel="Accounts"
                          size={144}
                        />
                      </TabsContent>
                    </Tabs>
                  </Card>
                </section>

                <section className="grid grid-cols-1 gap-4 @3xl/main:grid-cols-3">
                  <Card className="min-w-0 p-0 @3xl/main:col-span-2">
                    <div className="flex items-start justify-between gap-3 px-5 pt-5">
                      <div>
                        <h2 className="text-body-semibold text-foreground">Recent invoices</h2>
                        <p className="mt-0.5 text-caption-1-regular text-muted-foreground tnum">
                          {money.format(outstanding)} outstanding across {pending} pending
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="small"
                        trailingIcon={ArrowRight}
                        onClick={() => navigate("invoices")}
                      >
                        View all
                      </Button>
                    </div>
                    <div className="mt-3">{invoiceTable}</div>
                  </Card>

                  <div className="grid content-start gap-4">
                    <Card className="grid gap-4 p-5">
                      <div>
                        <h2 className="text-body-semibold text-foreground">Next payout</h2>
                        <p className="mt-2 text-title-1-semibold tnum text-foreground">
                          {payout.amount}
                        </p>
                        <p className="mt-1 text-caption-1-regular text-muted-foreground">
                          {payout.schedule}
                        </p>
                      </div>
                      <Progress
                        label="Volume this month"
                        value={payout.volume}
                        max={payout.limit}
                        getAriaValueText={() =>
                          `${money.format(payout.volume)} of ${money.format(payout.limit)}`
                        }
                      />
                      <Button
                        variant="secondary"
                        size="small"
                        onClick={() => notify("Opening payout settings…")}
                      >
                        Payout settings
                      </Button>
                    </Card>

                    <Card className="p-5">
                      <h2 className="text-body-semibold text-foreground">Activity</h2>
                      <Timeline className="mt-4">
                        {activity.map((entry) => (
                          <TimelineItem
                            key={entry.id}
                            title={entry.title}
                            time={entry.time}
                            tone={entry.tone}
                          >
                            {entry.detail}
                          </TimelineItem>
                        ))}
                      </Timeline>
                    </Card>
                  </div>
                </section>
              </>
            ) : page === "invoices" ? (
              <Card className="min-w-0 p-0 pt-3">{invoiceTable}</Card>
            ) : (
              <EmptyState
                className="flex-1 justify-center"
                icon={<PageIcon />}
                title={`${PAGE_TITLES[page]} goes here`}
                description="This template ships the overview and invoices. Add your own page in this slot."
                action={
                  <Button variant="secondary" size="small" onClick={() => navigate("overview")}>
                    Back to overview
                  </Button>
                }
              />
            )}
          </main>
        </div>
      </Sidebar>

      {searchOpen ? (
        // Mounted only while open: the palette listens for Ctrl K itself, and a
        // host page with its own Ctrl K search would otherwise open both.
        <CommandMenu label="Search the dashboard" open onOpenChange={setSearchOpen}>
          <CommandMenuInput placeholder="Search pages, invoices and actions…" />
          <CommandMenuList>
            <CommandMenuEmpty>Nothing matches.</CommandMenuEmpty>
            <CommandMenuGroup heading="Go to">
              {NAV.map((item) => (
                <CommandMenuItem
                  key={item.id}
                  value={`go ${item.label}`}
                  onSelect={() => {
                    navigate(item.id);
                    setSearchOpen(false);
                  }}
                >
                  <item.icon aria-hidden />
                  {item.label}
                </CommandMenuItem>
              ))}
            </CommandMenuGroup>
            <CommandMenuGroup heading="Invoices">
              {orders.map((order) => (
                <CommandMenuItem
                  key={order.id}
                  value={`${order.id} ${order.customer}`}
                  onSelect={() => {
                    navigate("invoices");
                    setSearchOpen(false);
                  }}
                >
                  <ReceiptText aria-hidden />
                  <span className="flex-1 truncate">
                    {order.id} · {order.customer}
                  </span>
                  <span className="text-caption-1-regular tnum text-muted-foreground">
                    {money.format(order.amount)}
                  </span>
                </CommandMenuItem>
              ))}
            </CommandMenuGroup>
            <CommandMenuGroup heading="Actions">
              <CommandMenuItem
                value="new report"
                onSelect={() => {
                  setSearchOpen(false);
                  notify("Draft report created.");
                }}
              >
                <Plus aria-hidden />
                New report
              </CommandMenuItem>
              <CommandMenuItem
                value="export csv"
                onSelect={() => {
                  setSearchOpen(false);
                  notify("Exporting invoices as CSV…");
                }}
              >
                <Download aria-hidden />
                Export invoices
              </CommandMenuItem>
            </CommandMenuGroup>
          </CommandMenuList>
        </CommandMenu>
      ) : null}

      {/* Always mounted, so the live region exists before the first message. */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex justify-end"
      >
        {notice ? (
          <div
            key={notice.id}
            onPointerEnter={() => setNoticePaused(true)}
            onPointerLeave={() => setNoticePaused(false)}
            onFocus={() => setNoticePaused(true)}
            onBlur={() => setNoticePaused(false)}
            className="pointer-events-auto flex max-w-full animate-fade-in items-center gap-3 rounded-xl floating px-3 py-2 text-body-2-regular text-popover-foreground"
          >
            <span className="min-w-0 flex-1">{notice.message}</span>
            {notice.undo ? (
              <button
                type="button"
                onClick={notice.undo}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-caption-1-semibold text-brand-strong hover:underline"
              >
                <Undo2 aria-hidden className="size-3.5" />
                Undo
              </button>
            ) : null}
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setNotice(null)}
              className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
