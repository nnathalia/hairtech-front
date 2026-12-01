import { AppSidebar } from "./_components/app-sidebar"

/**
 * Layout das telas internas: menu lateral + área de conteúdo.
 * O proxy já manda visitantes sem sessão para o login; a sessão é validada
 * na API pelo menu lateral e pelos dados de cada tela.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 bg-canvas">
      <AppSidebar />
      <main className="flex min-w-0 flex-1 flex-col">{children}</main>
    </div>
  )
}
