export function padZero(value: number): string {
  return String(value).padStart(2, '0')
}

export function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}
