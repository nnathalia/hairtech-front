import * as React from "react"

import { cn } from "@/shared/utils/cn"

type SectionProps = {
  id: string
  number: string
  title: string
  description: string
  children: React.ReactNode
}

export function Section({ id, number, title, description, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-border pt-12">
      <p className="ht-eyebrow text-gold-d">{number}</p>
      <h2 className="mt-1 font-heading text-[28px] leading-tight font-bold tracking-[-0.02em] text-ink">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl ht-sub">{description}</p>
      <div className="mt-8 flex flex-col gap-8">{children}</div>
    </section>
  )
}

export function Subsection({
  title,
  children,
  className,
}: {
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <h3 className="ht-h3 text-ink">{title}</h3>
      {children}
    </div>
  )
}

export function Swatch({
  name,
  hex,
  token,
  className,
  dark = false,
}: {
  name: string
  hex: string
  token: string
  className: string
  dark?: boolean
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div
        className={cn(
          "flex h-20 items-start p-3 font-heading text-sm font-semibold",
          dark ? "text-white" : "text-ink",
          className
        )}
      >
        Aa
      </div>
      <div className="flex flex-col gap-0.5 p-3">
        <span className="text-[13px] font-semibold text-ink">{name}</span>
        <span className="font-mono text-[11px] text-subtle uppercase">{hex}</span>
        <span className="font-mono text-[11px] text-subtle-2">{token}</span>
      </div>
    </div>
  )
}
