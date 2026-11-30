"use client"

import * as React from "react"
import { Eye, EyeOff, Lock } from "lucide-react"

import { Input, type InputProps } from "@/shared/components/ui/input"

type PasswordInputProps = Omit<InputProps, "type" | "icon"> & {
  /** Controla a visibilidade de fora (ex.: um botão alterna "nova" e "confirmar"). */
  visible?: boolean
  onVisibleChange?: (visible: boolean) => void
  /** Esconde o botão de mostrar/ocultar e usa `trailing` no lugar. */
  hideToggle?: boolean
}

/** Campo de senha com cadeado à esquerda e botão de mostrar/ocultar à direita. */
function PasswordInput({
  visible: visibleProp,
  onVisibleChange,
  hideToggle,
  trailing,
  ...props
}: PasswordInputProps) {
  const [visibleState, setVisibleState] = React.useState(false)
  const visible = visibleProp ?? visibleState

  function toggle() {
    const next = !visible
    setVisibleState(next)
    onVisibleChange?.(next)
  }

  const toggleButton = (
    <button
      type="button"
      onClick={toggle}
      aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
      aria-pressed={visible}
      className="-m-1 flex cursor-pointer rounded-md p-1 text-subtle-2 transition-colors hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none [&_svg]:size-[17px]"
    >
      {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
    </button>
  )

  return (
    <Input
      type={visible ? "text" : "password"}
      icon={<Lock />}
      trailing={hideToggle ? trailing : toggleButton}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      {...props}
    />
  )
}

export { PasswordInput, type PasswordInputProps }
