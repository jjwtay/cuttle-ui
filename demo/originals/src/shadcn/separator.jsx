/**
 * Copied from shadcn/ui, apps/v4/registry/new-york-v4/ui/separator.tsx, without its types.
 * MIT License, Copyright (c) 2023 shadcn, https://github.com/shadcn-ui/ui/blob/main/LICENSE.md
 */
import { cn } from "./cn.js";
import { Separator as SeparatorPrimitive } from "radix-ui";
function Separator({ className, orientation = "horizontal", decorative = true, ...props }) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        className,
      )}
      {...props}
    />
  );
}
export { Separator };
