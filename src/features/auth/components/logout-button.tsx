"use client"

import { LoaderCircle, LogOut } from "lucide-react"
import { useFormStatus } from "react-dom"

import { Button, type ButtonProps } from "@/shared/components/ui/button"

import { logoutAction } from "../actions/auth-actions"

function SubmitButton({ className, variant = "outline" }: Pick<ButtonProps, "className" | "variant">) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant={variant} disabled={pending} className={className}>
      {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <LogOut aria-hidden />}
      Sair
    </Button>
  )
}

/** Encerra a sessão na API, apaga o cookie e volta para o login. */
function LogoutButton(props: Pick<ButtonProps, "className" | "variant">) {
  return (
    <form action={logoutAction}>
      <SubmitButton {...props} />
    </form>
  )
}

export { LogoutButton }
