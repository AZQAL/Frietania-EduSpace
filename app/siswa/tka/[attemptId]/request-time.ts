import "server-only";

export function getRemainingSeconds(startedAt: string, durationMinutes: number): number {
  const deadline = new Date(startedAt).getTime() + durationMinutes * 60_000;
  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}
