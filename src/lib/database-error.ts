/** Keep the action context while exposing PostgREST's useful error details. */
export function databaseError(error: unknown, fallback: string): string {
  const db = error && typeof error === 'object' ? error as { code?: unknown; message?: unknown; details?: unknown; hint?: unknown } : {};
  const code = typeof db.code === 'string' ? ` [${db.code}]` : '';
  const message = typeof db.message === 'string' ? db.message : 'Unknown database error.';
  const details = typeof db.details === 'string' && db.details ? ` ${db.details}` : '';
  const hint = typeof db.hint === 'string' && db.hint ? ` Hint: ${db.hint}` : '';
  return `${fallback}${code}: ${message}${details}${hint}`;
}
