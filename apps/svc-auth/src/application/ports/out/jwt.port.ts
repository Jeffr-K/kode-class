import type { Effect } from "effect";
import type { Role } from "src/domain/aggregates/credential";
import type { AccountId } from "src/domain/values/account-id";
import type { UnauthorizedError } from "src/infrastructure/utils/app-error";

export interface Passport {
	sub: AccountId;
	email: string;
	role: Role;
	type: "access" | "refresh";
}

export interface JwtPort {
	signAccessToken(payload: Omit<Passport, "type">): string;
	signRefreshToken(payload: Omit<Passport, "type">): string;
	verifyAccessToken(token: string): Effect.Effect<Passport, UnauthorizedError>;
	verifyRefreshToken(token: string): Effect.Effect<Passport, UnauthorizedError>;
}
