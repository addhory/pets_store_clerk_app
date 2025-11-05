import React from "react";
import { cn } from "@/lib/utils";
import type { PetStatus } from "@/services/api";

export default function StatusIndicator({ status }: { status: PetStatus }) {
  const color =
    status === "available"
      ? "bg-chart-2"
      : status === "pending"
      ? "bg-chart-4"
      : "bg-destructive";
  const label = status[0].toUpperCase() + status.slice(1);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-md px-2 py-1 text-xs border",
        "border-input"
      )}
    >
      <span className={cn("size-2 rounded-full", color)} />
      {label}
    </span>
  );
}
