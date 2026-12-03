import { describe, expect, it } from "vitest"

import type { Customer, CustomerFormValues } from "../types/customer"
import {
  buildCustomerCreate,
  buildCustomerUpdate,
  fieldErrorsFromApi,
  initialCustomerValues,
  isCustomerFormValues,
  parseBlockingAppointments,
  validateCustomerForm,
} from "./customer-form"

const TODAY = "2026-06-11"

const valid: CustomerFormValues = {
  name: "Elena Gilbert",
  phone: "(69) 99988-7766",
  birthDate: "2001-01-08",
  notes: "Prefere atendimento à tarde.",
}

describe("validateCustomerForm", () => {
  it("aceita um cadastro completo e um só com os obrigatórios", () => {
    expect(validateCustomerForm(valid, TODAY)).toEqual({})
    expect(validateCustomerForm({ ...valid, birthDate: "", notes: "" }, TODAY)).toEqual({})
  })

  it("exige nome e telefone", () => {
    const errors = validateCustomerForm({ name: " ", phone: "", birthDate: "", notes: "" }, TODAY)
    expect(errors.name).toBe("Informe o nome completo.")
    expect(errors.phone).toBe("Informe o telefone.")
  })

  it("recusa nome com números e telefone incompleto", () => {
    const errors = validateCustomerForm({ ...valid, name: "Elena 2", phone: "(69) 9998" }, TODAY)
    expect(errors.name).toMatch(/apenas letras/)
    expect(errors.phone).toMatch(/Telefone inválido/)
  })

  it("recusa nascimento no futuro ou antes de 1900", () => {
    expect(validateCustomerForm({ ...valid, birthDate: "2026-06-12" }, TODAY).birthDate).toMatch(/futuro/)
    expect(validateCustomerForm({ ...valid, birthDate: "1899-12-31" }, TODAY).birthDate).toMatch(/1900/)
    expect(validateCustomerForm({ ...valid, birthDate: TODAY }, TODAY).birthDate).toBeUndefined()
  })

  it("limita as observações a 1000 caracteres", () => {
    expect(validateCustomerForm({ ...valid, notes: "a".repeat(1001) }, TODAY).notes).toMatch(/1000/)
    expect(validateCustomerForm({ ...valid, notes: "a".repeat(1000) }, TODAY).notes).toBeUndefined()
  })
})

describe("buildCustomerCreate", () => {
  it("envia o telefone só com dígitos e o nome sem espaços extras", () => {
    expect(buildCustomerCreate({ ...valid, name: "  Elena   Gilbert " })).toEqual({
      name: "Elena Gilbert",
      phone: "69999887766",
      birthDate: "2001-01-08",
      notes: "Prefere atendimento à tarde.",
    })
  })

  it("não envia os opcionais vazios", () => {
    expect(buildCustomerCreate({ ...valid, birthDate: "", notes: "  " })).toEqual({
      name: "Elena Gilbert",
      phone: "69999887766",
    })
  })
})

describe("buildCustomerUpdate", () => {
  it("envia só o que mudou", () => {
    expect(buildCustomerUpdate(valid, valid)).toEqual({})
    expect(buildCustomerUpdate({ ...valid, phone: "69 3221-1234" }, valid)).toEqual({ phone: "6932211234" })
  })

  it("ignora mudança só de formatação", () => {
    expect(buildCustomerUpdate({ ...valid, phone: "69999887766", name: "Elena  Gilbert" }, valid)).toEqual({})
  })

  it("apaga nascimento e observações esvaziados", () => {
    expect(buildCustomerUpdate({ ...valid, birthDate: "", notes: " " }, valid)).toEqual({
      birthDate: null,
      notes: null,
    })
  })
})

describe("initialCustomerValues", () => {
  it("formata o telefone e troca null por vazio", () => {
    const customer: Customer = {
      id: "1",
      name: "Hannah Wells",
      phone: "69998123344",
      birthDate: null,
      notes: null,
      createdAt: "2026-02-01T12:00:00.000Z",
      visits: 5,
      lastVisit: "2026-05-28",
    }
    expect(initialCustomerValues(customer)).toEqual({
      name: "Hannah Wells",
      phone: "(69) 99812-3344",
      birthDate: "",
      notes: "",
    })
    expect(initialCustomerValues(null)).toEqual({ name: "", phone: "", birthDate: "", notes: "" })
  })
})

describe("mensagens da API", () => {
  it("associa cada mensagem ao campo", () => {
    expect(
      fieldErrorsFromApi([
        "Telefone já cadastrado para outro cliente",
        "A data de nascimento não pode ser no futuro nem antes de 1900",
        "As observações devem ter no máximo 1000 caracteres",
        "O nome deve ter pelo menos 2 caracteres",
        "Algo inesperado",
      ])
    ).toEqual({
      phone: "Telefone já cadastrado para outro cliente",
      birthDate: "A data de nascimento não pode ser no futuro nem antes de 1900",
      notes: "As observações devem ter no máximo 1000 caracteres",
      name: "O nome deve ter pelo menos 2 caracteres",
    })
  })

  it("lê o total de agendamentos do bloqueio de exclusão", () => {
    expect(
      parseBlockingAppointments([
        "Não é possível excluir este cliente porque existem registros vinculados: 5 agendamentos.",
      ])
    ).toBe(5)
    expect(parseBlockingAppointments(["…registros vinculados: 1 agendamento."])).toBe(1)
    expect(parseBlockingAppointments(["Não é possível excluir este cliente."])).toBeNull()
  })
})

describe("isCustomerFormValues", () => {
  it("confere o formato vindo do navegador", () => {
    expect(isCustomerFormValues(valid)).toBe(true)
    expect(isCustomerFormValues({ ...valid, birthDate: null })).toBe(false)
    expect(isCustomerFormValues(null)).toBe(false)
  })
})
