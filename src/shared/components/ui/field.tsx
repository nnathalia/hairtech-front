import * as React from "react"

import { cn } from "@/shared/utils/cn"

import { Label } from "./label"

/**
 * Agrupa rótulo, controle, texto de ajuda e mensagem de erro de um campo.
 *
 * <Field>
 *   <FieldLabel htmlFor="email">E-mail</FieldLabel>
 *   <Input id="email" aria-describedby="email-help" />
 *   <FieldDescription id="email-help">Usado para o link de acesso.</FieldDescription>
 * </Field>
 */
function Field({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field"
      className={cn("flex w-full flex-col gap-2", className)}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  required,
  children,
  ...props
}: React.ComponentProps<typeof Label> & { required?: boolean }) {
  return (
    <Label className={className} {...props}>
      {children}
      {required && (
        <span aria-hidden className="text-st-cancel">
          *
        </span>
      )}
    </Label>
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn("text-xs text-subtle", className)}
      {...props}
    />
  )
}

function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-error"
      role="alert"
      className={cn("text-xs font-medium text-st-cancel", className)}
      {...props}
    />
  )
}

export { Field, FieldLabel, FieldDescription, FieldError }
