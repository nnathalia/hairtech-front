import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/shared/utils/cn"

/**
 * Campo de texto — Style Guide §07.
 * Altura de 42px, cantos suaves, foco em verde com halo.
 * Ícone de contexto à esquerda (`icon`); afixos e validações à direita (`trailing`).
 */
const inputClassName =
  "peer h-[42px] w-full min-w-0 rounded-lg border border-input bg-surface px-3.5 text-sm text-ink shadow-sm transition-[border-color,box-shadow] outline-none placeholder:text-subtle-2 hover:border-subtle-2/60 focus-visible:border-green focus-visible:ring-3 focus-visible:ring-green/15 disabled:cursor-not-allowed disabled:bg-muted disabled:text-subtle aria-invalid:border-st-cancel aria-invalid:ring-3 aria-invalid:ring-st-cancel/12 file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-semibold file:text-ink"

type InputProps = React.ComponentProps<"input"> & {
  /** Ícone Lucide exibido à esquerda do campo. */
  icon?: React.ReactNode
  /** Afixo, unidade ou indicador de validação exibido à direita. */
  trailing?: React.ReactNode
}

function Input({ className, type, icon, trailing, ...props }: InputProps) {
  const control = (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        inputClassName,
        icon && "pl-10",
        trailing && "pr-10",
        className
      )}
      {...props}
    />
  )

  if (!icon && !trailing) return control

  return (
    <div data-slot="input-group" className="relative w-full">
      {icon && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-subtle-2 peer-focus-visible:text-green [&_svg]:size-4"
        >
          {icon}
        </span>
      )}
      {control}
      {trailing && (
        <span className="absolute inset-y-0 right-3.5 flex items-center text-subtle [&_svg]:size-4">
          {trailing}
        </span>
      )}
    </div>
  )
}

export { Input, inputClassName, type InputProps }
