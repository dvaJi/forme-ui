import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "table",
  title: "Table",
  description:
    "A spreadsheet-style grid that renders only the rows in view, so a thousand rows scroll like ten. Columns resize and rearrange, cells and headers edit in place, and rows and columns are added and removed from their own menus.",
  category: "data-display",
  tier: "free",
  keywords: [
    "table",
    "data grid",
    "spreadsheet",
    "virtualized table",
    "editable table",
    "resizable columns",
    "infinite scroll",
  ],
  entry: "./table.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "infinite-scroll",
      title: "Infinite scroll",
      description:
        "A read-only event log that fetches the next page as you near the bottom, with skeleton rows while it loads.",
    },
  ],
  usage: `import { Table, type TableColumn } from "@/components/forme/table/table";

const columns: TableColumn<Project>[] = [
  { key: "name", header: "Project", editable: true },
  { key: "budget", header: "Budget", sortable: true, align: "end" },
];

<Table
  label="Projects"
  rows={projects}
  columns={columns}
  getRowId={(row) => row.id}
  resizable
  reorderable
  onCellEdit={(id, key, value) => update(id, key, value)}
/>`,
  guidance: {
    use: [
      "Large or growing sets of rows that people edit, rearrange or scroll through, such as a spreadsheet or a log.",
    ],
    avoid: [
      "A screen people mostly search and page through: Data Table has search, paging and bulk actions built in.",
      "Rows whose height varies: only the rows in view are rendered, and that needs every row to be `rowHeight` tall.",
    ],
    accessibility: [
      "`aria-rowcount` and `aria-rowindex` give the table's real size, though only the rows in view are rendered.",
      "Column grips and edges move and resize with the arrow keys, and every move, sort, insert and delete is announced.",
      "Deleting the row or column a menu came from moves focus to the table rather than dropping it.",
    ],
    motion: [
      "A dragged column lifts on a spring and the sort arrow turns; both stay still under reduced motion.",
    ],
    responsive: [
      "Columns keep their widths and the table scrolls sideways rather than squeezing them.",
      "Row and column controls show on hover or focus, and always on touch screens.",
    ],
  },
} satisfies FormeMetadata;
