import { describe, expect, it } from "vitest"

import type { AppNotification } from "../types/notification"
import {
  formatNotificationDay,
  formatNotificationTime,
  formatUnreadCount,
  groupNotificationsByDay,
} from "./format"

// 03/12/2026 às 15:00 em São Paulo (UTC-3).
const NOW = new Date("2026-12-03T18:00:00.000Z")

function notification(id: string, createdAt: string): AppNotification {
  return { id, type: "INFO", title: "Novo agendamento", message: "…", read: false, createdAt }
}

describe("formatNotificationTime", () => {
  it.each([
    ["2026-12-03T17:59:30.000Z", "agora"],
    ["2026-12-03T17:55:00.000Z", "há 5 min"],
    ["2026-12-03T16:30:00.000Z", "há 1 h"],
    ["2026-12-03T03:30:00.000Z", "há 14 h"], // 00:30 de hoje no salão
    ["2026-12-02T20:40:00.000Z", "ontem, 17:40"],
    ["2026-12-03T02:30:00.000Z", "ontem, 23:30"], // ainda é dia 02 em São Paulo
    ["2026-11-28T12:12:00.000Z", "28/11, 09:12"],
    ["2025-11-28T12:12:00.000Z", "28/11/2025, 09:12"],
  ])("%s → %s", (createdAt, expected) => {
    expect(formatNotificationTime(createdAt, NOW)).toBe(expected)
  })

  it("devolve vazio para data inválida", () => {
    expect(formatNotificationTime("ontem", NOW)).toBe("")
  })
})

describe("formatNotificationDay", () => {
  it.each([
    ["2026-12-03T10:00:00.000Z", "Hoje"],
    ["2026-12-02T10:00:00.000Z", "Ontem"],
    ["2026-11-28T10:00:00.000Z", "28 de novembro"],
    ["2025-11-28T10:00:00.000Z", "28 de novembro de 2025"],
  ])("%s → %s", (createdAt, expected) => {
    expect(formatNotificationDay(createdAt, NOW)).toBe(expected)
  })
})

describe("groupNotificationsByDay", () => {
  it("agrupa por dia mantendo a ordem da lista", () => {
    const groups = groupNotificationsByDay(
      [
        notification("a", "2026-12-03T17:55:00.000Z"),
        notification("b", "2026-12-03T12:00:00.000Z"),
        notification("c", "2026-12-02T20:40:00.000Z"),
      ],
      NOW
    )

    expect(groups.map((group) => [group.label, group.notifications.map((n) => n.id)])).toEqual([
      ["Hoje", ["a", "b"]],
      ["Ontem", ["c"]],
    ])
  })
})

describe("formatUnreadCount", () => {
  it.each([
    [0, "Nenhuma não lida"],
    [1, "1 não lida"],
    [4, "4 não lidas"],
  ])("%i → %s", (count, expected) => {
    expect(formatUnreadCount(count)).toBe(expected)
  })
})
