import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/shared/utils/cn"

/**
 * Botões — Style Guide §05.
 * Um único botão primário de marca por tela. Ghost e outline para ações
 * secundárias; danger reservado para exclusão/cancelamento.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/25 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:stroke-2 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-green text-white shadow-sm hover:bg-green-d",
        gold: "bg-gold text-gold-ink shadow-sm hover:bg-gold-d focus-visible:ring-gold/35",
        outline:
          "border-border bg-surface text-ink shadow-sm hover:border-green-border hover:bg-green-tint hover:text-green-d aria-expanded:bg-green-tint",
        ghost:
          "text-subtle hover:bg-green-tint hover:text-green-d aria-expanded:bg-green-tint",
        destructive:
          "border-st-cancel-border bg-surface text-st-cancel hover:border-st-cancel hover:bg-st-cancel hover:text-white focus-visible:ring-st-cancel/25",
        link: "h-auto px-0 text-green underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-[34px] gap-1.5 px-3 text-[13px] [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-10",
        "icon-sm": "size-[34px] [&_svg:not([class*='size-'])]:size-3.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = ButtonPrimitive.Props & VariantProps<typeof buttonVariants>

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants, type ButtonProps }
