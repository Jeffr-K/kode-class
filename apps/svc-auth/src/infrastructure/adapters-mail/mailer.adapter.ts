import { Injectable } from "@nestjs/common";
import { Effect } from "effect";
import type { MailPort } from "../../application/ports/out/mail.port";

@Injectable()
export class MailerAdapter implements MailPort {
	sendPasswordResetLink(to: string, token: string): Effect.Effect<void, never> {
		// Mock implementation for now
		console.log(`Sending password reset link to ${to}: ${token}`);
		return Effect.void;
	}

	sendEmailVerificationCode(to: string, code: string): Effect.Effect<void, never> {
		// Mock implementation for now
		console.log(`Sending verification code ${code} to ${to}`);
		return Effect.void;
	}
}
