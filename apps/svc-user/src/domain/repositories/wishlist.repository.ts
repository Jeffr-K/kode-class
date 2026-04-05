import type { Effect, Option } from "effect";
import type { NotFoundError } from "src/infrastructure/utils/app-error";
import type { DbError } from "src/infrastructure/utils/database-error";
import type { WishlistItem } from "../aggregates/wishlist-item";
import type { CourseId } from "../values/course-id";
import type { UserId } from "../values/user-id";

export interface WishlistRepository {
	findAllByUserId(userId: UserId): Effect.Effect<WishlistItem[], DbError>;
	findOne(userId: UserId, courseId: CourseId): Effect.Effect<Option.Option<WishlistItem>, DbError>;
	save(item: WishlistItem): Effect.Effect<WishlistItem, DbError>;
	delete(userId: UserId, courseId: CourseId): Effect.Effect<void, DbError | NotFoundError>;
}
