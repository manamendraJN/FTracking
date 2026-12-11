// src/lib/database-error.ts
/** Keep the action context while exposing PostgREST's useful error details. */
function databaseError(error, fallback) {
	const db = error && typeof error === "object" ? error : {};
	return `${fallback}${typeof db.code === "string" ? ` [${db.code}]` : ""}: ${typeof db.message === "string" ? db.message : "Unknown database error."}${typeof db.details === "string" && db.details ? ` ${db.details}` : ""}${typeof db.hint === "string" && db.hint ? ` Hint: ${db.hint}` : ""}`;
}
export { databaseError as t };
