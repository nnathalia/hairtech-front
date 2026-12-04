import { Award } from "lucide-react"

import { cn } from "@/shared/utils/cn"

/** Selo dourado da especialidade (lista, modal e exclusão — telas 10, 11 e 10b). */
function SpecialtyIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-gold-l text-gold-d [&_svg]:size-4",
        className
      )}
    >
      <Award />
    </span>
  )
}

export { SpecialtyIcon }
