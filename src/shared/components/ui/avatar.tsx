import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/shared/utils/cn"
import { getInitials } from "@/shared/utils/initials"

/**
 * Avatar — Style Guide §06.
 * Sempre com iniciais, nunca fotos genéricas. A cor vem de uma paleta
 * rotativa de 6 tons e é derivada do nome, então a mesma pessoa mantém
 * sempre a mesma cor em qualquer tela.
 */
const AVATAR_TONES = [
  "bg-a1",
  "bg-a2",
  "bg-a3",
  "bg-a4",
  "bg-a5",
  "bg-a6",
] as const

function getAvatarTone(name: string) {
  let hash = 0
  for (const char of name.trim().toLowerCase()) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length]
}

const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white select-none ring-2 ring-surface",
  {
    variants: {
      size: {
        sm: "size-7 text-[11px]",
        default: "size-9 text-xs",
        lg: "size-12 text-base",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

type AvatarProps = Omit<AvatarPrimitive.Root.Props, "children"> &
  VariantProps<typeof avatarVariants> & {
    /** Nome completo; usado para as iniciais, a cor e o texto alternativo. */
    name: string
    /** Imagem opcional (ex.: foto enviada pelo próprio usuário). */
    src?: string
  }

function Avatar({ name, src, size, className, ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(avatarVariants({ size }), getAvatarTone(name), className)}
      {...props}
    >
      {src && (
        <AvatarPrimitive.Image
          src={src}
          alt={name}
          className="size-full object-cover"
        />
      )}
      <AvatarPrimitive.Fallback aria-label={name}>
        {getInitials(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}

export { Avatar, avatarVariants, getAvatarTone, type AvatarProps }
