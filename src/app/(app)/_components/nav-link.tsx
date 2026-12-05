"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/shared/utils/cn"

type NavLinkProps = {
  href: string
  /** Pré-carrega também o conteúdo que depende da URL (ver `NavItem.prefetchContent`). */
  prefetchContent?: boolean
  children: React.ReactNode
}

/** Item do menu lateral; destaca a rota atual (inclusive sub-rotas; a Agenda, em "/", só nela mesma). */
function NavLink({ href, prefetchContent = false, children }: NavLinkProps) {
  const pathname = usePathname()
  const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))

  return (
    <Link
      href={href}
      prefetch={prefetchContent ? true : "auto"}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex w-full items-center gap-2.75 rounded-sm px-2.75 py-2.25 text-[13.5px] leading-[1.2] tracking-[-0.005em] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-sidebar-ring/40 [&_svg]:size-4.5 [&_svg]:shrink-0",
        active
          ? "bg-green font-semibold text-white"
          : "font-medium text-sidebar-text hover:bg-sidebar-accent hover:text-white"
      )}
    >
      {children}
    </Link>
  )
}

export { NavLink }
