import type { Appointment } from "../types/appointment"

/** Agendamento de exemplo para os testes (Coloração da Mariana com o Kenji, 14:00–16:00). */
export function makeAppointment(overrides: Partial<Appointment> = {}): Appointment {
  return {
    id: "1d9b3f7a-2c4e-4a6b-8d0f-3e5a7c9b1d2f",
    customer: { id: "2b7e4f1a-9c3d-4e8b-a6f2-5d1c0b9e8a74", name: "Mariana Costa", phone: "11987654321" },
    service: { id: "b3f8e2a1-6c4d-4e9f-a7b2-5d1c8e3f9a04", name: "Coloração completa" },
    professional: { id: "d5a1c9e2-7b3f-4c8d-9e6a-2f4b8c1d3e5a", name: "Kenji Kishimoto" },
    date: "2026-06-12",
    startTime: "14:00",
    endTime: "16:00",
    durationMinutes: 120,
    price: 250,
    status: "SCHEDULED",
    notes: null,
    ...overrides,
  }
}
