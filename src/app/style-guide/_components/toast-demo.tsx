"use client"

import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react"

import { Button } from "@/shared/components/ui/button"
import { useToast } from "@/shared/components/ui/toast"

export function ToastDemo() {
  const toast = useToast()

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toast.success({
            title: "Agendamento confirmado",
            description: "Coloração de Fernanda Lima marcada para sex, 12 jun às 13:00.",
          })
        }
      >
        <CircleCheck /> Sucesso
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toast.warning({
            title: "Conflito de horário",
            description: "Marina já possui um atendimento neste intervalo. Revise a agenda.",
          })
        }
      >
        <TriangleAlert /> Alerta
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toast.error({
            title: "Não foi possível salvar",
            description: "Verifique sua conexão e tente novamente.",
          })
        }
      >
        <CircleX /> Erro
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toast.info({
            title: "Link de acesso enviado",
            description: "O novo usuário receberá um e-mail para definir a própria senha.",
          })
        }
      >
        <Info /> Informação
      </Button>
    </div>
  )
}
