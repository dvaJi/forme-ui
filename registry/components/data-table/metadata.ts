import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "data-table",
  title: "Data Table",
  description:
    "A typed table with sortable headers, search, row selection with bulk actions and paging. Columns are data and every cell is yours to render. A sticky header, aria-sort, an indeterminate select-all, and a selection that survives sorting.",
  category: "data-display",
  tier: "free",
  keywords: [
    "data table",
    "table",
    "datagrid",
    "sortable table",
    "row selection",
    "tanstack table",
  ],
  entry: "./data-table.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { DataTable, type DataTableColumn } from "@/components/forme/data-table/data-table";

const columns: DataTableColumn<Invoice>[] = [
  { id: "customer", header: "Customer", cell: (row) => row.customer, sortValue: (row) => row.customer },
  { id: "amount", header: "Amount", cell: (row) => money(row.amount), align: "end" },
];

<DataTable label="Invoices" rows={invoices} columns={columns} getRowId={(row) => row.id} selectable />`,
  guidance: {
    use: [
      "Screens that are mostly a table, where people sort, search, select and page through rows.",
    ],
    avoid: [
      "Thousands of rows: it sorts and pages on the client. Keep the markup and move the sorting and paging to the server.",
      "Small read-only lists, where a plain table is simpler.",
      "Spreadsheet-style editing, resizing or rearranging columns, or infinite scroll: use Table.",
    ],
    accessibility: [
      "The sorted header carries `aria-sort`, and select-all is indeterminate when only some rows are picked.",
      "The selection count is announced as it changes.",
    ],
    responsive: [
      "Columns marked `hideOnMobile` drop below `sm`, and the search field goes full width.",
      "The header sticks while the body scrolls.",
    ],
  },
} satisfies FormeMetadata;
