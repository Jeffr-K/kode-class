import { Injectable } from "@nestjs/common";
import { Effect, Option } from "effect";
import type { User } from "src/domain/aggregates/user";
import type { UserRepository } from "src/domain/repositories/user.repository";
import { NotFoundError } from "src/infrastructure/utils/app-error";
import type { DbError } from "src/infrastructure/utils/database-error";

/**
 * 인메모리 UserRepository 구현체
 *
 * 실제 DB(MySQL + MikroORM) 어댑터로 교체 전까지 사용하는 개발/테스트용 구현.
 * UserRepository 인터페이스만 만족하면 어떤 구현체로도 교체 가능 — 헥사고날 포트 설계의 핵심.
 */
@Injectable()
export class InMemoryUserRepositoryAdapter implements UserRepository {
	private readonly store = new Map<string, User>();

	findByEmail(email: string): Effect.Effect<Option.Option<User>, DbError> {
		const found = [...this.store.values()].find((u) => u.email === email);
		return Effect.succeed(found ? Option.some(found) : Option.none());
	}

	findById(id: string): Effect.Effect<User, DbError | NotFoundError> {
		const user = this.store.get(id);
		if (!user) {
			return Effect.fail(
				new NotFoundError({
					message: `유저를 찾을 수 없습니다: ${id}`,
					statusCode: 404,
				}),
			);
		}
		return Effect.succeed(user);
	}

	save(user: User): Effect.Effect<User, DbError> {
		this.store.set(user.id, user);
		return Effect.succeed(user);
	}

	update(user: User): Effect.Effect<User, DbError> {
		this.store.set(user.id, user);
		return Effect.succeed(user);
	}
}
