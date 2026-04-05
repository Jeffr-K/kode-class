import { Injectable } from "@nestjs/common";
import { Effect } from "effect";
import type { Notification } from "src/domain/aggregates/notification";
import type { NotificationRepository } from "src/domain/repositories/notification.repository";
import type { UserId } from "src/domain/values/user-id";
import { NotFoundError } from "src/infrastructure/utils/app-error";
import type { DbError } from "src/infrastructure/utils/database-error";

@Injectable()
export class InMemoryNotificationRepositoryAdapter implements NotificationRepository {
	private readonly store = new Map<string, Notification>();

	findAllByUserId(userId: UserId): Effect.Effect<Notification[], DbError> {
		const items = [...this.store.values()].filter((n) => n.userId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
		return Effect.succeed(items);
	}

	findById(id: string): Effect.Effect<Notification, DbError | NotFoundError> {
		const n = this.store.get(id);
		if (!n) {
			return Effect.fail(
				new NotFoundError({
					message: `알림을 찾을 수 없습니다: ${id}`,
					statusCode: 404,
				}),
			);
		}
		return Effect.succeed(n);
	}

	update(notification: Notification): Effect.Effect<Notification, DbError> {
		this.store.set(notification.id, notification);
		return Effect.succeed(notification);
	}

	updateMany(notifications: Notification[]): Effect.Effect<void, DbError> {
		return Effect.forEach(notifications, (n) => Effect.sync(() => this.store.set(n.id, n))).pipe(
			Effect.asVoid, // 결과값인 배열을 void로 변환
		);
	}
}
