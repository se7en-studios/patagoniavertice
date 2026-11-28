"use client";

export interface AgendaIcsInput {
  titulo: string;
  descripcion: string;
  ubicacion: string;
  fechaISO: string; // YYYY-MM-DD
  franja: "manana" | "tarde";
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function escapeIcs(text: string) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Genera y descarga un archivo .ics compatible con Google Calendar, Apple Calendar y Outlook. */
export function downloadAgendaIcs(input: AgendaIcsInput): void {
  const [y, m, d] = input.fechaISO.split("-").map(Number);
  if (!y || !m || !d) return;

  // Hora Argentina (UTC-3): mañana 10:30-11:15 ART (13:30-14:15Z), tarde 16:30-17:15 ART (19:30-20:15Z)
  const startHourUtc = input.franja === "manana" ? 13 : 19;
  const dtStart = `${y}${pad(m)}${pad(d)}T${pad(startHourUtc)}3000Z`;
  const dtEnd = `${y}${pad(m)}${pad(d)}T${pad(startHourUtc + 1)}1500Z`;
  const now = new Date();
  const dtStamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ALTUM SCI//Private Office//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:altum-${Date.now()}@altumsci.com.ar`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcs(input.titulo)}`,
    `DESCRIPTION:${escapeIcs(input.descripcion)}`,
    `LOCATION:${escapeIcs(input.ubicacion)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `altum-reunion-${input.fechaISO}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
