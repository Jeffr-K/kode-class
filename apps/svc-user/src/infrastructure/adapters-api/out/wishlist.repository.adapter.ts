import { Injectable } from "@nestjs/common";
import { Effect, Option } from "effect";
import type { WishlistItem } from "src/domain/aggregates/wishlist-item";
import type { WishlistRepository } from "src/domain/repositories/wishlist.repository";
import type { CourseId } from "src/domain/values/course-id";
import type { UserId } from "src/domain/values/user-id";
import { NotFoundError } from "src/infrastructure/utils/app-error";
import type { DbError } from "src/infrastructure/utils/database-error";

@Injectable()
export class InMemoryWishlistRepositoryAdapter implements WishlistRepository {
	private readonly store = new Map<string, WishlistItem>();

	private key(userId: UserId, courseId: CourseId): string {
		return `${userId}:${courseId}`;
	}

	findAllByUserId(userId: UserId): Effect.Effect<WishlistItem[], DbError> {
		const items = [...this.store.values()].filter((i) => i.userId === userId);
		return Effect.succeed(items);
	}

	findOne(userId: UserId, courseId: CourseId): Effect.Effect<Option.Option<WishlistItem>, DbError> {
		const item = this.store.get(this.key(userId, courseId));
		return Effect.succeed(item ? Option.some(item) : Option.none());
	}

	save(item: WishlistItem): Effect.Effect<WishlistItem, DbError> {
		this.store.set(this.key(item.userId, item.courseId), item);
		return Effect.succeed(item);
	}

	delete(userId: UserId, courseId: CourseId): Effect.Effect<void, DbError | NotFoundError> {
		const k = this.key(userId, courseId);
		if (!this.store.has(k)) {
			return Effect.fail(
				new NotFoundError({
					message: "찜 목록에 없는 강의입니다.",
					statusCode: 404,
				}),
			);
		}
		this.store.delete(k);
		return Effect.void;
	}
}
