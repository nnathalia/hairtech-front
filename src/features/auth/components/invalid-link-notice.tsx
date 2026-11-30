import Link from "next/link"
import { ArrowLeft, LinkIcon } from "lucide-react"

import { buttonVariants } from "@/shared/components/ui/button"
import { cn } from "@/shared/utils/cn"

import { AuthFormHeader } from "./auth-form-parts"

/** Exibido quando a página de definição de senha é aberta sem token. */
function InvalidLinkNotice({ variant }: { variant: "first-access" | "reset" }) {
  return (
    <div className="flex w-full max-w-[380px] flex-col">
      <AuthFormHeader icon={LinkIcon} title="Link inválido">
        {variant === "reset"
          ? "Este link de redefinição está incompleto ou expirou. Solicite um novo para continuar."
          : "Este link de convite está incompleto ou expirou. Peça ao administrador um novo convite."}
      </AuthFormHeader>

      <div className="mt-6 flex flex-col gap-4">
        {variant === "reset" && (
          <Link href="/recuperar-senha" className={cn(buttonVariants(), "h-11 w-full text-[13.5px]")}>
            Solicitar novo link
          </Link>
        )}
        <Link
          href="/login"
          className="flex items-center justify-center gap-1.5 self-center rounded-sm text-[13px] font-semibold text-green underline-offset-4 hover:underline"
        >
          <ArrowLeft aria-hidden size={15} />
          Voltar para o login
        </Link>
      </div>
    </div>
  )
}

export { InvalidLinkNotice }
