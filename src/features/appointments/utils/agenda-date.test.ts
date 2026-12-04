import { describe, expect, it } from "vitest"

import {
  addDays,
  formatDateRange,
  formatDayWithWeekday,
  formatLongDay,
  formatShortDate,
  fromMinutes,
  isCalendarDate,
  isoWeek,
  minutesNowInTimeZone,
  relativeDayLabel,
  startOfWeek,
  toMinutes,
  todayInTimeZone,
  weekDates,
  weekdayOf,
} from "./agenda-date"

describe("datas da agenda", () => {
  it("valida datas que existem no calendário", () => {
    expect(isCalendarDate("2026-06-12")).toBe(true)
    expect(isCalendarDate("2026-02-30")).toBe(false)
    expect(isCalendarDate("12/06/2026")).toBe(false)
  })

  it("usa o fuso do salão para hoje e para a hora atual", () => {
    // 02:30 UTC ainda é o dia anterior em São Paulo (UTC-3).
    const now = new Date("2026-06-13T02:30:00Z")
    expect(todayInTimeZone(now)).toBe("2026-06-12")
    expect(minutesNowInTimeZone(now)).toBe(23 * 60 + 30)
  })

  it("converte horários em minutos e de volta", () => {
    expect(toMinutes("13:30")).toBe(810)
    expect(fromMinutes(810)).toBe("13:30")
    expect(fromMinutes(8 * 60)).toBe("08:00")
  })

  it("soma dias atravessando meses e anos", () => {
    expect(addDays("2026-06-30", 1)).toBe("2026-07-01")
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31")
  })

  it("calcula a semana de segunda a domingo", () => {
    expect(weekdayOf("2026-06-12")).toBe(5)
    expect(startOfWeek("2026-06-14")).toBe("2026-06-08")
    expect(weekDates("2026-06-12")).toEqual([
      "2026-06-08",
      "2026-06-09",
      "2026-06-10",
      "2026-06-11",
      "2026-06-12",
      "2026-06-13",
      "2026-06-14",
    ])
  })

  it("numera a semana no padrão ISO", () => {
    expect(isoWeek("2026-06-12")).toEqual({ week: 24, year: 2026 })
    // 1º de janeiro de 2027 é sexta: ainda pertence à semana 53 de 2026.
    expect(isoWeek("2027-01-01")).toEqual({ week: 53, year: 2026 })
  })

  it("formata como no protótipo", () => {
    expect(formatLongDay("2026-06-12")).toBe("Sexta-feira, 12 de junho")
    expect(formatLongDay("2026-06-13")).toBe("Sábado, 13 de junho")
    expect(formatDayWithWeekday("2026-06-12")).toBe("Sexta, 12 de junho")
    expect(formatShortDate("2026-06-12")).toBe("Sex, 12 jun 2026")
    expect(formatShortDate("2026-06-12", { withYear: false })).toBe("Sex, 12 jun")
  })

  it("formata o intervalo da semana", () => {
    expect(formatDateRange("2026-06-08", "2026-06-13")).toBe("08 – 13 de junho")
    expect(formatDateRange("2026-06-29", "2026-07-04")).toBe("29 de junho – 04 de julho")
    expect(formatDateRange("2026-12-28", "2027-01-02")).toBe("28 de dezembro de 2026 – 02 de janeiro de 2027")
  })

  it("nomeia hoje, amanhã e ontem", () => {
    expect(relativeDayLabel("2026-06-12", "2026-06-12")).toBe("Hoje")
    expect(relativeDayLabel("2026-06-13", "2026-06-12")).toBe("Amanhã")
    expect(relativeDayLabel("2026-06-11", "2026-06-12")).toBe("Ontem")
    expect(relativeDayLabel("2026-06-20", "2026-06-12")).toBeNull()
  })
})
