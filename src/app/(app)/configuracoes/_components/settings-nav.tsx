import { Suspense } from "react"

import { getCurrentUser } from "@/features/auth"

import { SettingsTabs } from "./settings-tabs"

/** Lê o perfil para decidir quais abas mostrar. */
async function SettingsTabsForUser() {
  const user = await getCurrentUser()
  return <SettingsTabs isAdmin={user.role === "ADMIN"} />
}

/**
 * Abas de Configurações conforme o perfil. Enquanto a sessão carrega, mostra
 * só as abas comuns a todos; a do Administrador entra em seguida.
 */
function SettingsNav() {
  return (
    <Suspense fallback={<SettingsTabs />}>
      <SettingsTabsForUser />
    </Suspense>
  )
}

export { SettingsNav }
