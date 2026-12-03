import { describe, expect, it } from "vitest"

import type { UserFormValues } from "../types/user"
import {
  buildUserUpdate,
  fieldErrorsFromApi,
  fieldForApiMessage,
  isUserFormValues,
  isValidEmail,
  normalizeName,
  sameItems,
  validateEmail,
  validateName,
  validateProfessionalStep,
  validateUserForm,
  validateUserStep,
} from "./user-form"

const VALID: UserFormValues = {
  name: "Marina Duarte",
  email: "marina.duarte@hairtech.com",
  role: "RECEPTIONIST",
  specialtyIds: [],
  workDays: [],
}

describe("validateName", () => {
  it("aceita acentos, hífen, apóstrofo e ponto", () => {
    expect(validateName("Ana-Clara D’Ávila Jr.")).toBeUndefined()
  })

  it("exige o nome", () => {
    expect(validateName("   ")).toBe("Informe o nome completo.")
  })

  it("exige pelo menos 2 caracteres", () => {
    expect(validateName("A")).toMatch(/pelo menos 2/)
  })

  it("recusa números e símbolos", () => {
    expect(validateName("Marina 2")).toMatch(/apenas letras/)
    expect(validateName("Marina@")).toMatch(/apenas letras/)
  })

  it("normaliza espaços", () => {
    expect(normalizeName("  Marina    Duarte ")).toBe("Marina Duarte")
  })
})

describe("validateEmail", () => {
  it("exige o e-mail", () => {
    expect(validateEmail("")).toBe("Informe o e-mail.")
  })

  it("recusa formato inválido", () => {
    expect(validateEmail("marina@hairtech")).toBe("Informe um e-mail válido.")
    expect(isValidEmail("marina@hairtech")).toBe(false)
  })

  it("aceita com espaços e maiúsculas (são normalizados)", () => {
    expect(validateEmail("  Marina@HairTech.com ")).toBeUndefined()
    expect(isValidEmail("  Marina@HairTech.com ")).toBe(true)
  })
})

describe("validateUserStep", () => {
  it("sem erros quando tudo está preenchido", () => {
    expect(validateUserStep(VALID)).toEqual({})
  })

  it("exige o perfil", () => {
    expect(validateUserStep({ ...VALID, role: null })).toEqual({
      role: "Selecione o perfil de acesso.",
    })
  })
})

describe("validateProfessionalStep", () => {
  it("exige especialidade e dia (o turno vem do padrão do estabelecimento)", () => {
    expect(Object.keys(validateProfessionalStep(VALID))).toEqual(["specialtyIds", "workDays"])
  })
})

describe("validateUserForm", () => {
  it("só valida a etapa profissional para o perfil Profissional", () => {
    expect(validateUserForm(VALID)).toEqual({})
    expect(validateUserForm({ ...VALID, role: "PROFESSIONAL" })).toHaveProperty("specialtyIds")
  })

  it("profissional completo passa", () => {
    expect(
      validateUserForm({ ...VALID, role: "PROFESSIONAL", specialtyIds: ["s1"], workDays: ["MONDAY"] })
    ).toEqual({})
  })
})

describe("buildUserUpdate", () => {
  const original: UserFormValues = {
    name: "Kenji Kishimoto",
    email: "kenji@hairtech.com",
    role: "PROFESSIONAL",
    specialtyIds: ["s1", "s2"],
    workDays: ["MONDAY", "TUESDAY"],
  }

  it("sem mudanças não envia nada", () => {
    expect(buildUserUpdate({ ...original, specialtyIds: ["s2", "s1"] }, original)).toEqual({})
  })

  it("envia só nome e e-mail alterados, já normalizados", () => {
    expect(buildUserUpdate({ ...original, name: " Kenji  K. ", email: "KENJI@hairtech.com" }, original)).toEqual({
      name: "Kenji K.",
    })
  })

  it("envia só a lista que mudou", () => {
    expect(buildUserUpdate({ ...original, workDays: ["TUESDAY", "WEDNESDAY"] }, original)).toEqual({
      professional: { workDays: ["TUESDAY", "WEDNESDAY"] },
    })
  })

  it("não manda dados de profissional para outros perfis", () => {
    const receptionist = { ...original, role: "RECEPTIONIST" as const }
    expect(buildUserUpdate({ ...receptionist, workDays: [] }, receptionist)).toEqual({})
  })

  it("troca de perfil para Recepcionista manda só o perfil", () => {
    expect(buildUserUpdate({ ...original, role: "RECEPTIONIST" }, original)).toEqual({ role: "RECEPTIONIST" })
  })

  it("troca de perfil para Profissional manda especialidades e dias, mesmo os já preenchidos", () => {
    const receptionist: UserFormValues = { ...original, role: "RECEPTIONIST", specialtyIds: [], workDays: [] }
    expect(
      buildUserUpdate({ ...receptionist, role: "PROFESSIONAL", specialtyIds: ["s1"], workDays: ["MONDAY"] }, receptionist)
    ).toEqual({ role: "PROFESSIONAL", professional: { specialtyIds: ["s1"], workDays: ["MONDAY"] } })
  })
})

describe("fieldForApiMessage", () => {
  it.each([
    ["Selecione ao menos uma especialidade", "specialtyIds"],
    ["Selecione ao menos um dia de atendimento", "workDays"],
    ["Nome com caracteres inválidos", "name"],
    ["O e-mail deve ter no máximo 160 caracteres", "email"],
  ])("%s → %s", (message, field) => {
    expect(fieldForApiMessage(message)).toBe(field)
  })

  it("mensagem do turno padrão fica sem campo (vai para o aviso geral)", () => {
    expect(fieldForApiMessage("Configure o turno padrão do estabelecimento antes de cadastrar profissionais")).toBeUndefined()
  })

  it("fieldErrorsFromApi guarda a primeira mensagem de cada campo", () => {
    expect(fieldErrorsFromApi(["Nome com caracteres inválidos", "O nome é obrigatório", "Erro qualquer"])).toEqual({
      name: "Nome com caracteres inválidos",
    })
  })
})

describe("isUserFormValues", () => {
  it("aceita valores válidos", () => {
    expect(isUserFormValues(VALID)).toBe(true)
  })

  it.each([
    ["null", null],
    ["lista como texto", { ...VALID, specialtyIds: "s1" }],
    ["perfil desconhecido", { ...VALID, role: "ROOT" }],
    ["dia inválido", { ...VALID, workDays: ["FUNDAY"] }],
  ])("recusa %s", (_, value) => {
    expect(isUserFormValues(value)).toBe(false)
  })
})

describe("sameItems", () => {
  it("ignora a ordem", () => {
    expect(sameItems(["a", "b"], ["b", "a"])).toBe(true)
    expect(sameItems(["a"], ["a", "b"])).toBe(false)
  })
})
