"use client";

import { ActionSwap } from "../action-swap";

const items = [
  { id: "draft", label: "Save draft" },
  { id: "saved", label: "Saved" },
  { id: "publish", label: "Publish" },
  { id: "published", label: "Published" },
];

export function CascadeExample() {
  return <ActionSwap items={items} animation="cascade" variant="primary" />;
}
