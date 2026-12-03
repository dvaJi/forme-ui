"use client";

import { Bell, BellOff } from "lucide-react";

import { ActionSwap } from "../action-swap";

const items = [
  { id: "follow", label: "Follow", icon: <Bell /> },
  { id: "following", label: "Following", icon: <BellOff /> },
];

export function RollExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ActionSwap items={items} animation="roll" variant="primary" />
      <ActionSwap items={items} animation="roll" />
      <ActionSwap items={items} animation="roll" size="small" />
    </div>
  );
}
