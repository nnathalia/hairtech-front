import * as React from "react"

import { cn } from "@/shared/utils/cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-24 w-full min-w-0 resize-y rounded-lg border border-input bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm transition-[border-color,box-shadow] outline-none placeholder:text-subtle-2 hover:border-subtle-2/60 focus-visible:border-green focus-visible:ring-3 focus-visible:ring-green/15 disabled:cursor-not-allowed disabled:bg-muted disabled:text-subtle aria-invalid:border-st-cancel aria-invalid:ring-3 aria-invalid:ring-st-cancel/12",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
