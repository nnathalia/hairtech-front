import { Suspense } from "react"
import type { Metadata } from "next"

import { AuthShell, LoginBrandPanel, LoginForm, LoginStatusNotice } from "@/features/auth"

export const metadata: Metadata = { title: "Entrar" }

export default function LoginPage() {
  return (
    <AuthShell panel={<LoginBrandPanel />}>
      <LoginForm
        notice={
          <Suspense fallback={null}>
            <LoginStatusNotice />
          </Suspense>
        }
      />
    </AuthShell>
  )
}
