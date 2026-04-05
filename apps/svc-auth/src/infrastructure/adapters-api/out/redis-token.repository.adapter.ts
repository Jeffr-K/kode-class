import { Injectable } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { Effect, Option } from "effect";
import { Redis } from "ioredis";
import type { TokenRepository } from "src/domain/repositories/token.repository";
import type { AccountId } from "src/domain/values/account-id";
import { DbError } from "src/infrastructure/utils/database-error";

@Injectable()
export class RedisTokenRepositoryAdapter implements TokenRepository {
	private readonly redis: Redis;

	constructor(configService: ConfigService) {
		this.redis = new Redis({
			host: configService.get<string>("REDIS_HOST") || "localhost",
			port: configService.get<number>("REDIS_PORT") || 6380,
		});
	}

	saveRefreshToken(accountId: AccountId, token: string, ttlSeconds: number): Effect.Effect<void, DbError> {
		return Effect.tryPromise({
			try: () => this.redis.set(`refresh_token:${accountId.toString()}`, token, "EX", ttlSeconds),
			catch: (e: unknown) => new DbError({ message: "Redis set failed", statusCode: 500, cause: e }),
		}).pipe(Effect.asVoid);
	}

	findRefreshToken(accountId: AccountId): Effect.Effect<Option.Option<string>, DbError> {
		return Effect.gen(this, function* () {
			const token = yield* Effect.tryPromise({
				try: () => this.redis.get(`refresh_token:${accountId.toString()}`),
				catch: (e: unknown) => new DbError({ message: "Redis get failed", statusCode: 500, cause: e }),
			});
			return token ? Option.some(token) : Option.none();
		});
	}

	deleteRefreshToken(accountId: AccountId): Effect.Effect<void, DbError> {
		return Effect.tryPromise({
			try: () => this.redis.del(`refresh_token:${accountId.toString()}`),
			catch: (e: unknown) => new DbError({ message: "Redis del failed", statusCode: 500, cause: e }),
		}).pipe(Effect.asVoid);
	}

	saveEmailVerifyCode(email: string, code: string, ttlSeconds: number): Effect.Effect<void, DbError> {
		return Effect.tryPromise({
			try: () => this.redis.set(`email_verify:${email}`, code, "EX", ttlSeconds),
			catch: (e: unknown) => new DbError({ message: "Redis set failed", statusCode: 500, cause: e }),
		}).pipe(Effect.asVoid);
	}

	findEmailVerifyCode(email: string): Effect.Effect<Option.Option<string>, DbError> {
		return Effect.gen(this, function* () {
			const code = yield* Effect.tryPromise({
				try: () => this.redis.get(`email_verify:${email}`),
				catch: (e: unknown) => new DbError({ message: "Redis get failed", statusCode: 500, cause: e }),
			});
			return code ? Option.some(code) : Option.none();
		});
	}

	deleteEmailVerifyCode(email: string): Effect.Effect<void, DbError> {
		return Effect.tryPromise({
			try: () => this.redis.del(`email_verify:${email}`),
			catch: (e: unknown) => new DbError({ message: "Redis del failed", statusCode: 500, cause: e }),
		}).pipe(Effect.asVoid);
	}

	savePasswordResetToken(email: string, token: string, ttlSeconds: number): Effect.Effect<void, DbError> {
		return Effect.tryPromise({
			try: () => this.redis.set(`password_reset:${email}`, token, "EX", ttlSeconds),
			catch: (e: unknown) => new DbError({ message: "Redis set failed", statusCode: 500, cause: e }),
		}).pipe(Effect.asVoid);
	}

	findPasswordResetToken(email: string): Effect.Effect<Option.Option<string>, DbError> {
		return Effect.gen(this, function* () {
			const token = yield* Effect.tryPromise({
				try: () => this.redis.get(`password_reset:${email}`),
				catch: (e: unknown) => new DbError({ message: "Redis get failed", statusCode: 500, cause: e }),
			});
			return token ? Option.some(token) : Option.none();
		});
	}

	deletePasswordResetToken(email: string): Effect.Effect<void, DbError> {
		return Effect.tryPromise({
			try: () => this.redis.del(`password_reset:${email}`),
			catch: (e: unknown) => new DbError({ message: "Redis del failed", statusCode: 500, cause: e }),
		}).pipe(Effect.asVoid);
	}
}
