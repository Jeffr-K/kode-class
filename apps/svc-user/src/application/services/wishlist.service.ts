import { Inject, Injectable } from "@nestjs/common";
import { Effect, Option } from "effect";
import { WishlistLogic } from "src/domain/aggregates/wishlist-item";
import type { WishlistRepository } from "src/domain/repositories/wishlist.repository";
import { CourseId } from "src/domain/values/course-id";
import { UserId } from "src/domain/values/user-id";
import { WISHLIST_REPOSITORY } from "src/infrastructure/tokens";
import { ConflictError, type NotFoundError } from "src/infrastructure/utils/app-error";
import type { DbError } from "src/infrastructure/utils/database-error";
import { WishlistResponse } from "../ports/out/wishlist.response";

@Injectable()
export class WishlistService {
	constructor(
		@Inject(WISHLIST_REPOSITORY)
		readonly wishlistRepository: WishlistRepository,
	) {}

	getWishlist(rawUserId: string): Effect.Effect<WishlistResponse, DbError> {
		const { wishlistRepository } = this;
		const userId = UserId.from(rawUserId);

		return Effect.gen(function* () {
			const items = yield* wishlistRepository.findAllByUserId(userId);
			return new WishlistResponse(items);
		});
	}

	addToWishlist(rawUserId: string, rawCourseId: string): Effect.Effect<WishlistResponse, DbError | ConflictError> {
		const { wishlistRepository } = this;
		const userId = UserId.from(rawUserId);
		const courseId = CourseId.from(rawCourseId);

		return Effect.gen(function* () {
			// 중복 찜 체크
			const existing = yield* wishlistRepository.findOne(userId, courseId);
			if (Option.isSome(existing)) {
				return yield* Effect.fail(
					new ConflictError({
						message: "이미 찜한 강의입니다.",
						statusCode: 409,
					}),
				);
			}

			const item = yield* WishlistLogic.create({
				id: crypto.randomUUID(),
				userId,
				courseId,
			});
			yield* wishlistRepository.save(item);

			// 변경 후 목록 반환
			const items = yield* wishlistRepository.findAllByUserId(userId);
			return new WishlistResponse(items);
		});
	}

	removeFromWishlist(rawUserId: string, rawCourseId: string): Effect.Effect<void, DbError | NotFoundError> {
		const { wishlistRepository } = this;
		const userId = UserId.from(rawUserId);
		const courseId = CourseId.from(rawCourseId);

		return wishlistRepository.delete(userId, courseId);
	}
}
