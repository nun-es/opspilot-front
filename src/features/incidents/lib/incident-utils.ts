import type { IncidentContainment } from "@/features/incidents/types/incident";

type SlaState = IncidentContainment["priorities"][number]["slaState"];

/** Readable duration with at most two units, e.g. 340 → "5 h 40 min", 3000 → "2 d 2 h". */
export function formatMinutes(totalMinutes: number) {
  const minutes = Math.abs(Math.round(totalMinutes));
  const parts = [
    [Math.floor(minutes / 1440), "d"],
    [Math.floor((minutes % 1440) / 60), "h"],
    [minutes % 60, "min"],
  ] as const;
  return parts.filter(([value]) => value > 0).slice(0, 2).map(([value, unit]) => `${value} ${unit}`).join(" ") || "0 min";
}

export function formatDueIn(slaState: SlaState, minutesRemaining: number | null) {
  if (slaState === "BREACHED") return minutesRemaining && minutesRemaining < 0 ? `Vencido há ${formatMinutes(minutesRemaining)}` : "Vencido";
  if (!minutesRemaining || minutesRemaining <= 0) return "Vence em menos de 1 min";
  return `Vence em ${formatMinutes(minutesRemaining)}`;
}
