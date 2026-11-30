import { CircleAlert, CircleCheck } from "lucide-react"

import { cn } from "@/shared/utils/cn"

import { evaluatePassword } from "../utils/password-rules"

/** Checklist dos requisitos da senha, atualizado conforme o usuário digita. */
function PasswordRequirements({ password, id }: { password: string; id?: string }) {
  return (
    <ul id={id} aria-label="Requisitos da senha" className="flex flex-col gap-2">
      {evaluatePassword(password).map((rule) => {
        const Icon = rule.met ? CircleCheck : CircleAlert
        return (
          <li
            key={rule.id}
            data-met={rule.met}
            className={cn(
              "flex items-center gap-2.25 text-[12.5px]",
              rule.met ? "text-green" : "text-subtle"
            )}
          >
            <Icon
              aria-hidden
              size={15}
              className={cn("shrink-0", !rule.met && "text-subtle-2")}
            />
            {rule.label}
            <span className="sr-only">{rule.met ? "(atendido)" : "(pendente)"}</span>
          </li>
        )
      })}
    </ul>
  )
}

export { PasswordRequirements }
