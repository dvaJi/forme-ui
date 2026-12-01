/**
 * The dashboard's types and the believable defaults it renders with no props.
 *
 * Everything here is plain data. Replace any of it by passing the matching prop;
 * the defaults are generated deterministically, so the server and the browser
 * render the same numbers.
 */

export interface DashboardKpi {
  id: string;
  label: string;
  /** Already formatted. The stat does not guess your currency or your locale. */
  value: string;
  /** Change against the previous period, as a fraction: `0.124` is +12.4%. */
  delta?: number;
  /** For metrics where down is good: churn, latency, cost. */
  invertDelta?: boolean;
  deltaLabel?: string;
  trend?: readonly number[];
}

export type DashboardRevenueRow = {
  /** The x label, already formatted: "Oct 11". */
  date: string;
  revenue: number;
  expansion: number;
};

export interface DashboardChannel {
  name: string;
  sessions: number;
}

export interface DashboardPlan {
  label: string;
  /** Paying accounts on this plan. */
  value: number;
}

export type DashboardOrderStatus = "Paid" | "Pending" | "Failed" | "Refunded";

export interface DashboardOrder {
  id: string;
  customer: string;
  status: DashboardOrderStatus;
  /** ISO date, so the column sorts chronologically. */
  issued: string;
  amount: number;
}

export type DashboardTone = "neutral" | "brand" | "success" | "warning" | "destructive";

export interface DashboardActivity {
  id: string;
  title: string;
  /** Preformatted: "12 min ago", "Yesterday". */
  time: string;
  detail?: string;
  tone?: DashboardTone;
}

export interface DashboardNotification {
  id: string;
  title: string;
  time: string;
  unread?: boolean;
}

export interface DashboardPayout {
  /** Already formatted. */
  amount: string;
  /** "October 15 · Wells Fargo •••• 4821" */
  schedule: string;
  /** Volume processed this period, and the plan's limit. */
  volume: number;
  limit: number;
}

// A tiny seeded generator: the same series on every render, no hydration drift.
let seed = 42;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function buildRevenue(): DashboardRevenueRow[] {
  const rows: DashboardRevenueRow[] = [];
  let value = 18.4;
  for (let day = 89; day >= 0; day--) {
    const date = new Date(2026, 9, 11);
    date.setDate(date.getDate() - day);
    value = Math.max(12, value + 0.18 + (random() - 0.5) * 4.2);
    rows.push({
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      revenue: Math.round(value * 1000),
      expansion: Math.round(value * 1000 * (0.3 + random() * 0.08)),
    });
  }
  return rows;
}

export const DEFAULT_REVENUE: readonly DashboardRevenueRow[] = buildRevenue();

export const DEFAULT_KPIS: readonly DashboardKpi[] = [
  {
    id: "mrr",
    label: "MRR",
    value: "$48,210",
    delta: 0.124,
    deltaLabel: "vs last month",
    trend: [28, 31, 30, 35, 34, 39, 42, 41, 46, 50, 54, 58],
  },
  {
    id: "users",
    label: "Active users",
    value: "8,942",
    delta: 0.031,
    deltaLabel: "vs last month",
    trend: [61, 64, 62, 68, 70, 69, 74, 73, 78, 81, 84, 89],
  },
  {
    id: "conversion",
    label: "Conversion",
    value: "3.42%",
    delta: -0.004,
    deltaLabel: "vs last month",
    trend: [41, 40, 42, 39, 38, 39, 36, 37, 35, 36, 34, 34],
  },
  {
    id: "churn",
    label: "Churn",
    value: "1.8%",
    delta: -0.003,
    invertDelta: true,
    deltaLabel: "lower is better",
    trend: [24, 25, 23, 24, 22, 23, 21, 22, 20, 21, 19, 18],
  },
];

export const DEFAULT_CHANNELS: readonly DashboardChannel[] = [
  { name: "Direct", sessions: 12840 },
  { name: "Organic search", sessions: 9120 },
  { name: "Referral", sessions: 4730 },
  { name: "Social", sessions: 4050 },
  { name: "Email", sessions: 3010 },
];

export const DEFAULT_PLANS: readonly DashboardPlan[] = [
  { label: "Starter", value: 412 },
  { label: "Team", value: 286 },
  { label: "Business", value: 131 },
  { label: "Enterprise", value: 38 },
];

export const DEFAULT_ORDERS: readonly DashboardOrder[] = [
  { id: "INV-2317", customer: "Ada Kim", status: "Paid", issued: "2026-10-09", amount: 1240 },
  {
    id: "INV-2316",
    customer: "Marcus Chen",
    status: "Pending",
    issued: "2026-10-09",
    amount: 860.5,
  },
  {
    id: "INV-2315",
    customer: "Luna Rodrigues",
    status: "Paid",
    issued: "2026-10-08",
    amount: 2310,
  },
  {
    id: "INV-2314",
    customer: "Priya Natarajan",
    status: "Failed",
    issued: "2026-10-08",
    amount: 540,
  },
  { id: "INV-2313", customer: "Tom Okafor", status: "Paid", issued: "2026-10-07", amount: 1095.25 },
  {
    id: "INV-2312",
    customer: "Sofia Marchetti",
    status: "Refunded",
    issued: "2026-10-06",
    amount: 720,
  },
  { id: "INV-2311", customer: "Jonas Weber", status: "Paid", issued: "2026-10-05", amount: 3480 },
  {
    id: "INV-2310",
    customer: "Mei Tanaka",
    status: "Pending",
    issued: "2026-10-04",
    amount: 415.75,
  },
  { id: "INV-2309", customer: "Omar Haddad", status: "Paid", issued: "2026-10-03", amount: 1980 },
  {
    id: "INV-2308",
    customer: "Elena Petrova",
    status: "Pending",
    issued: "2026-10-02",
    amount: 655,
  },
];

export const DEFAULT_ACTIVITY: readonly DashboardActivity[] = [
  {
    id: "a1",
    title: "Jonas Weber upgraded to Business",
    time: "12 min ago",
    detail: "+$240 MRR, prorated from today",
    tone: "success",
  },
  {
    id: "a2",
    title: "Payment failed for INV-2314",
    time: "1 h ago",
    detail: "Card declined. A retry is scheduled for tomorrow.",
    tone: "destructive",
  },
  {
    id: "a3",
    title: "Weekly revenue report sent",
    time: "3 h ago",
    detail: "Delivered to 6 people in Finance",
    tone: "brand",
  },
  {
    id: "a4",
    title: "Usage at 82% of the plan",
    time: "Yesterday",
    detail: "Credits reset on November 1",
    tone: "warning",
  },
];

export const DEFAULT_NOTIFICATIONS: readonly DashboardNotification[] = [
  { id: "n1", title: "Marcus Chen opened INV-2316", time: "8 min ago", unread: true },
  { id: "n2", title: "Payout of $8,420.00 is scheduled", time: "2 h ago", unread: true },
  { id: "n3", title: "Priya Natarajan's card was declined", time: "1 h ago", unread: true },
  { id: "n4", title: "Export finished: September invoices", time: "Yesterday" },
];

export const DEFAULT_PAYOUT: DashboardPayout = {
  amount: "$8,420.00",
  schedule: "October 15 · Wells Fargo •••• 4821",
  volume: 43900,
  limit: 50000,
};
