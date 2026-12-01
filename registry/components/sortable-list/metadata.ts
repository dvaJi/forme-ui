import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "sortable-list",
  title: "Sortable List",
  description:
    "A list you reorder by dragging a handle, or with the arrow keys once the handle has focus. The other rows move aside on a spring, the rest of each row stays free for text and links, and every keyboard move is announced with its new position.",
  category: "motion",
  tier: "free",
  keywords: ["sortable list", "drag and drop", "reorder", "dnd", "priorities", "kanban"],
  entry: "./sortable-list.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { SortableList } from "@/components/forme/sortable-list/sortable-list";

<SortableList
  label="Priorities"
  items={tasks}
  onReorder={setTasks}
  getId={(task) => task.id}
  getLabel={(task) => task.title}
  renderItem={(task) => <span>{task.title}</span>}
/>`,
  guidance: {
    use: ["Short lists whose order is the data: priorities, steps, a playlist."],
    avoid: [
      "Long lists. Reordering hundreds of rows by drag is slower than a “move to” action.",
      "Moving items between groups or columns — that is a board.",
    ],
    accessibility: [
      "Every row's handle works from the keyboard: focus it and press the up and down arrows.",
      "Each keyboard move is announced with the item's new position.",
      "The handle's label names the item and its position, read from `getLabel`.",
    ],
    motion: [
      "The rows around the dragged one move aside on a spring; reduced motion makes the moves instant.",
    ],
    responsive: [
      "Dragging starts only from the handle, so a touch scroll that begins on a row still scrolls the page.",
    ],
  },
} satisfies FormeMetadata;
