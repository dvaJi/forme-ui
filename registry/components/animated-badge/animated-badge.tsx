"use client";

import { AlertTriangle, Check, Circle, Info, LoaderCircle, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { ActionSwapIcon, ActionSwapText } from "../action-swap/action-swap";
import type { ActionSwapAnimation } from "../action-swap/action-swap";
import { Badge } from "../badge/badge";
import type { BadgeProps, BadgeVariant } from "../badge/badge";

export type AnimatedBadgeStatus =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "loading";

export interface AnimatedBadgeProps extends Omit<BadgeProps, "variant" | "children"> {
  /** Sets the colour and the icon. A new status rolls the icon in. */
  status?: AnimatedBadgeStatus;
  /** Plain text or a count. A new label rolls in and the badge stretches to fit. */
  children?: string | number;
  /** An icon in place of the status icon. */
  icon?: ReactNode;
  /** Show the icon before the label. Off, the badge shows its status dot instead. */
  showIcon?: boolean;
  /** Breathe the tint to show work in progress. On while `status` is "loading". */
  pulse?: boolean;
  /** How the old label leaves and the new one arrives. */
  animation?: ActionSwapAnimation;
  /** What decides that the label changed. Defaults to the label itself. */
  contentKey?: string | number;
}

// Loading and info share the brand tint: both say "the system has this".
const variants = {
  neutral: "neutral",
  info: "brand",
  success: "success",
  warning: "warning",
  destructive: "destructive",
  loading: "brand",
} satisfies Record<AnimatedBadgeStatus, BadgeVariant>;

const icons = {
  neutral: Circle,
  info: Info,
  success: Check,
  warning: AlertTriangle,
  destructive: X,
  loading: LoaderCircle,
} satisfies Record<AnimatedBadgeStatus, LucideIcon>;

/**
 * A Badge whose status and label change in place: Queued to Building to Live,
 * or a count ticking up. The icon rolls, the label rolls, and the pill
 * stretches to the new label on a spring rather than snapping.
 *
 * The colour changes at once, as every Forme colour does; only the geometry
 * moves. Under reduced motion everything swaps instantly.
 */
export function AnimatedBadge({
  status = "neutral",
  size = "md",
  children,
  icon,
  showIcon = true,
  pulse = status === "loading",
  animation = "roll",
  contentKey,
  className,
  ...props
}: AnimatedBadgeProps) {
  const reduce = useReducedMotion();
  const Icon = icons[status];
  // 0 is a real count; an empty string from a conditional caller is not.
  const label = children === undefined || children === "" ? null : String(children);

  return (
    <Badge
      variant={variants[status]}
      size={size}
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      {/* Opacity alone: scaling the layer would open a ring inside the pill. */}
      {pulse && !reduce ? (
        <motion.span
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-current"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}
      {showIcon ? (
        <ActionSwapIcon value={status} animation={animation} className="size-3">
          {icon ?? <Icon className={status === "loading" ? "animate-spin" : undefined} />}
        </ActionSwapIcon>
      ) : null}
      {label === null ? null : (
        <ActionSwapText value={String(contentKey ?? label)} animation={animation}>
          {label}
        </ActionSwapText>
      )}
    </Badge>
  );
}
