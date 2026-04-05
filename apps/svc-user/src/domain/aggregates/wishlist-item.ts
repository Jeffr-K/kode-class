import { Effect } from "effect";
import type { CourseId } from "../values/course-id";
import type { UserId } from "../values/user-id";

// ---------------------------------------------------------------------------
// Aggregate
// ---------------------------------------------------------------------------
export interface WishlistItem {
	readonly id: string;
	readonly userId: UserId;
	readonly courseId: CourseId;
	readonly addedAt: Date;
}

// ---------------------------------------------------------------------------
// Logic
// ---------------------------------------------------------------------------
export const WishlistLogic = {
	create(params: { id: string; userId: UserId; courseId: CourseId }): Effect.Effect<WishlistItem, never> {
		return Effect.succeed({
			id: params.id,
			userId: params.userId,
			courseId: params.courseId,
			addedAt: new Date(),
		});
	},
} as const;
