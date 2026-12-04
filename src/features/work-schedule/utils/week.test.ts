import { describe, expect, it } from "vitest"

import type { WorkScheduleDay } from "@/features/users"

import { buildWeek, changedDays, draftPayload, initialDraft, isDayDirty, mergeSavedDays } from "./week"

const morning = { startTime: "09:00", endTime: "12:00" }
const afternoon = { startTime: "13:00", endTime: "19:00" }
const shift = { startTime: "08:00", endTime: "18:00" }

function day(dayOfWeek: WorkScheduleDay["dayOfWeek"], custom: WorkScheduleDay["timeRanges"] | null): WorkScheduleDay {
  const timeRanges = custom ?? [shift]
  return {
    dayOfWeek,
    dayName: dayOfWeek,
    dayShortName: dayOfWeek,
    defaultTimeRanges: [shift],
    customHours: custom !== null,
    timeRanges,
    startTime: timeRanges[0].startTime,
    endTime: timeRanges.at(-1)!.endTime,
  }
}

describe("buildWeek", () => {
  it("monta a semana de segunda a domingo, com folga nos dias não autorizados", () => {
    const monday = day("MONDAY", [morning])
    const week = buildWeek([monday])
    expect(week.map(({ label }) => label)).toEqual(["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"])
    expect(week[0].day).toBe(monday)
    expect(week.slice(1).every(({ day }) => day === null)).toBe(true)
  })
})

describe("rascunho de um dia", () => {
  it("começa com as faixas próprias, ou null quando segue o turno padrão", () => {
    expect(initialDraft(day("MONDAY", [afternoon, morning]))).toEqual([morning, afternoon])
    expect(initialDraft(day("MONDAY", null))).toBeNull()
  })

  it("envia lista vazia para voltar ao turno padrão", () => {
    expect(draftPayload(null)).toEqual([])
    expect(draftPayload([afternoon, morning])).toEqual([morning, afternoon])
  })

  it("só fica alterado quando muda o que está salvo", () => {
    const custom = day("MONDAY", [morning])
    expect(isDayDirty(custom, [morning])).toBe(false)
    expect(isDayDirty(custom, [morning, afternoon])).toBe(true)
    expect(isDayDirty(custom, [])).toBe(true)

    const standard = day("TUESDAY", null)
    expect(isDayDirty(standard, null)).toBe(false)
    expect(isDayDirty(standard, [])).toBe(false)
    expect(isDayDirty(standard, [shift])).toBe(true)
  })
})

describe("changedDays", () => {
  it("lista só os dias alterados, na ordem da semana", () => {
    const schedule = [day("MONDAY", [morning]), day("TUESDAY", null), day("FRIDAY", [morning])]
    expect(
      changedDays(schedule, { MONDAY: [morning], TUESDAY: [afternoon], FRIDAY: [] })
    ).toEqual([
      { dayOfWeek: "TUESDAY", timeRanges: [afternoon] },
      { dayOfWeek: "FRIDAY", timeRanges: [] },
    ])
  })
})

describe("mergeSavedDays", () => {
  it("troca só os dias devolvidos pela API", () => {
    const schedule = [day("MONDAY", [morning]), day("TUESDAY", null)]
    const saved = day("TUESDAY", [afternoon])
    expect(mergeSavedDays(schedule, [saved])).toEqual([schedule[0], saved])
  })
})
