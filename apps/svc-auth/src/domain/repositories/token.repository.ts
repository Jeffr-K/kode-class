import type { Effect, Option } from "effect";
import type { DbError } from "src/infrastructure/utils/database-error";
import type { AccountId } from "../values/account-id";

export interface TokenRepository {
	/** Refresh Token 저장 (기존 토큰 덮어씀 — rotation) */
	saveRefreshToken(accountId: AccountId, token: string, ttlSeconds: number): Effect.Effect<void, DbError>;

	/** 저장된 Refresh Token 조회 */
	findRefreshToken(accountId: AccountId): Effect.Effect<Option.Option<string>, DbError>;

	/** Refresh Token 삭제 (로그아웃) */
	deleteRefreshToken(accountId: AccountId): Effect.Effect<void, DbError>;

	/** 이메일 인증 코드 저장 */
	saveEmailVerifyCode(email: string, code: string, ttlSeconds: number): Effect.Effect<void, DbError>;

	/** 이메일 인증 코드 조회 */
	findEmailVerifyCode(email: string): Effect.Effect<Option.Option<string>, DbError>;

	/** 이메일 인증 코드 삭제 (인증 완료 후) */
	deleteEmailVerifyCode(email: string): Effect.Effect<void, DbError>;

	/** 비밀번호 재설정 토큰 저장 */
	savePasswordResetToken(email: string, token: string, ttlSeconds: number): Effect.Effect<void, DbError>;

	/** 비밀번호 재설정 토큰 조회 */
	findPasswordResetToken(email: string): Effect.Effect<Option.Option<string>, DbError>;

	/** 비밀번호 재설정 토큰 삭제 */
	deletePasswordResetToken(email: string): Effect.Effect<void, DbError>;
}
