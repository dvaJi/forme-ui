import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "file-dropzone",
  title: "File Dropzone",
  description:
    "A drop target that is also a real file picker, so click, keyboard and drag all work. Checks type and size on drop as well as in the picker, and reports each rejected file by name.",
  category: "inputs",
  tier: "free",
  keywords: [
    "file upload",
    "dropzone",
    "drag and drop",
    "uploader",
    "attachments",
    "avatar upload",
    "image gallery",
    "upload progress",
    "cover image",
  ],
  entry: "./file-dropzone.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "avatar",
      title: "Avatar",
      description:
        "A round profile photo that is itself the drop target, with an instant preview, a remove button and the size limit under it.",
    },
    {
      name: "compact",
      title: "Compact",
      description:
        "One strip for a form: an Add files button, the picks as thumbnails beside it and a count against the limit.",
    },
    {
      name: "gallery",
      title: "Gallery",
      description:
        "A drop zone over an image grid, seeded with saved photos, with a running total and Clear all.",
    },
    {
      name: "progress",
      title: "Upload queue",
      description:
        "Each file as a card with its own progress bar, a retry when one fails, and counts of what is done, running and failed.",
    },
    {
      name: "table",
      title: "Table",
      description:
        "Documents in a table you drop straight onto, with a progress ring while each sends and download, retry and delete per row.",
    },
    {
      name: "sortable",
      title: "Sortable",
      description:
        "Listing photos you put in order by dragging a handle or with the arrow keys; the first one is the cover.",
    },
    {
      name: "cover",
      title: "Cover image",
      description:
        "A wide banner with Change and Remove over the photo, a percent ring while the new one uploads, and the image guidelines below.",
    },
  ],
  usage: `import { FileDropzone } from "@/components/forme/file-dropzone/file-dropzone";

<FileDropzone
  accept="image/*"
  maxSize={10 * 1024 * 1024}
  hint="PNG or JPG up to 10 MB"
  onFiles={upload}
  onReject={(messages) => messages.forEach((message) => toast.error(message))}
/>`,
  guidance: {
    use: [
      "Uploading files by dropping them or picking them.",
      "Any other drop target, like an avatar or a banner, built on the exported `useFileDrop`.",
    ],
    avoid: ["A single small file in a dense form, where a plain file input fits better."],
    accessibility: [
      "The zone is a `<label>` for a hidden file input, so clicking, Enter, Space and the native picker all work.",
      "Rejected files come back to `onReject` as messages to show, never silently dropped.",
    ],
    responsive: [
      "On a phone, tapping opens the system file picker; dragging is only an extra path.",
    ],
  },
} satisfies FormeMetadata;
