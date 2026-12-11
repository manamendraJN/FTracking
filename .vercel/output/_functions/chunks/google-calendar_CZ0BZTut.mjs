import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { env } from "node:process";
// src/lib/google-calendar.ts
function googleConfig() {
	const clientId = env.GOOGLE_CLIENT_ID ?? "";
	const clientSecret = env.GOOGLE_CLIENT_SECRET ?? "";
	const encryptionKey = env.GOOGLE_TOKEN_ENCRYPTION_KEY ?? "";
	let key;
	try {
		key = /^[0-9a-fA-F]{64}$/.test(encryptionKey) ? Buffer.from(encryptionKey, "hex") : Buffer.from(encryptionKey, "base64");
	} catch {
		key = Buffer.alloc(0);
	}
	if (key.length !== 32) throw new Error("Set GOOGLE_TOKEN_ENCRYPTION_KEY to a 32-byte base64 or 64-character hex key.");
	if (!clientId || !clientSecret) throw new Error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the server.");
	return {
		clientId,
		clientSecret,
		key
	};
}
function encryptGoogleTokens(tokens, key) {
	const iv = randomBytes(12);
	const cipher = createCipheriv("aes-256-gcm", key, iv);
	const data = Buffer.concat([cipher.update(JSON.stringify(tokens), "utf8"), cipher.final()]);
	return `${iv.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}.${data.toString("base64url")}`;
}
function decryptGoogleTokens(value, key) {
	const [iv, tag, data] = value.split(".");
	if (!iv || !tag || !data) throw new Error("Stored Google credentials are invalid.");
	const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"));
	decipher.setAuthTag(Buffer.from(tag, "base64url"));
	return JSON.parse(Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8"));
}
function googleRedirectUri(origin) {
	return env.GOOGLE_REDIRECT_URI ?? new URL("/api/google/callback", origin).toString();
}
async function usableAccessToken(tokens, config) {
	if (tokens.expires_at > Date.now() + 6e4) return tokens;
	if (!tokens.refresh_token) throw new Error("Google authorization expired. Disconnect and reconnect Calendar.");
	const form = new URLSearchParams({
		client_id: config.clientId,
		client_secret: config.clientSecret,
		refresh_token: tokens.refresh_token,
		grant_type: "refresh_token"
	});
	const response = await fetch("https://oauth2.googleapis.com/token", {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: form
	});
	const result = await response.json();
	if (!response.ok || !result.access_token) throw new Error("Google token refresh failed. Reconnect Calendar.");
	return {
		...tokens,
		access_token: result.access_token,
		expires_at: Date.now() + Number(result.expires_in ?? 3600) * 1e3,
		token_type: result.token_type ?? tokens.token_type
	};
}
export { usableAccessToken as a, googleRedirectUri as i, encryptGoogleTokens as n, googleConfig as r, decryptGoogleTokens as t };
