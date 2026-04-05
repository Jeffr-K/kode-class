import type { Effect, Option } from "effect";
import type { NotFoundError } from "src/infrastructure/utils/app-error";
import type { DbError } from "src/infrastructure/utils/database-error";
import type { User } from "../aggregates/user";
import type { Email } from "../values/email";
import type { UserId } from "../values/user-id";

export interface UserRepository {
	/** 이메일로 유저 조회. 없으면 Option.none() */
	findByEmail(email: Email): Effect.Effect<Option.Option<User>, DbError>;

	/** ID로 유저 조회. 없으면 NotFoundError */
	findById(id: UserId | string): Effect.Effect<User, DbError | NotFoundError>;

	/** 신규 유저 저장 */
	save(user: User): Effect.Effect<User, DbError>;

	/** 기존 유저 업데이트 */
	update(user: User): Effect.Effect<User, DbError>;
}
