/**
 * Copied from shadcn/ui, apps/v4/registry/new-york-v4/ui/spinner.tsx, without its types.
 * MIT License, Copyright (c) 2023 shadcn, https://github.com/shadcn-ui/ui/blob/main/LICENSE.md
 */
import { cn } from "./cn.js";
import { Loader2Icon } from "lucide-react";
function Spinner({ className, ...props }) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}
export { Spinner };
