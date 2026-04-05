import type { Effect } from "effect";

export interface MailPort {
	sendEmailVerificationCode(to: string, code: string): Effect.Effect<void, never>;
	sendPasswordResetLink(to: string, token: string): Effect.Effect<void, never>;
}
