import { Scissors, Tag } from "lucide-react"

import { cn } from "@/shared/utils/cn"

const iconBoxClassName =
  "flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-green-tint text-green-d [&_svg]:size-4"

/** Tesoura em verde-claro: serviço (lista, modal e exclusão — telas 15, 16 e 15b). */
function ServiceIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn(iconBoxClassName, className)}>
      <Scissors />
    </span>
  )
}

/** Etiqueta em verde-claro: categoria (cards, modal e exclusão — telas 17, 18 e 17b). */
function CategoryIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn(iconBoxClassName, className)}>
      <Tag />
    </span>
  )
}

/** Botão de ícone das ações (editar, excluir) nas listas do catálogo. */
const iconButtonClassName =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-sm text-subtle transition-colors outline-none hover:bg-green-tint hover:text-green-d focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-subtle [&_svg]:size-3.75"

/** Variante de exclusão: vermelho no hover. */
const deleteButtonClassName = cn(iconButtonClassName, "hover:bg-st-cancel-bg hover:text-st-cancel")

export { CategoryIcon, deleteButtonClassName, iconButtonClassName, ServiceIcon }
