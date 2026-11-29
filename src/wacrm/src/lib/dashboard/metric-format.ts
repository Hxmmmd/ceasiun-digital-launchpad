export function responseTargetRate(withinTarget: number, total: number): number | null {
  return total > 0 ? Math.round((withinTarget / total) * 100) : null
}
