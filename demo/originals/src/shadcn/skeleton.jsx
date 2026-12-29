/**
 * Copied from shadcn/ui, apps/v4/registry/new-york-v4/ui/skeleton.tsx, without its types.
 * MIT License, Copyright (c) 2023 shadcn, https://github.com/shadcn-ui/ui/blob/main/LICENSE.md
 */
import { cn } from "./cn.js";
function Skeleton({ className, ...props }) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-accent", className)}
      {...props}
    />
  );
}
export { Skeleton };
