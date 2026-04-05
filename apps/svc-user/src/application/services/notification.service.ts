import { Inject, Injectable } from "@nestjs/common";
import { Effect } from "effect";
import { NotificationLogic } from "src/domain/aggregates/notification";
import type { NotificationRepository } from "src/domain/repositories/notification.repository";
import { UserId } from "src/domain/values/user-id";
import { NOTIFICATION_REPOSITORY } from "src/infrastructure/tokens";
import { type DomainError, NotFoundError } from "src/infrastructure/utils/app-error";
import type { DbError } from "src/infrastructure/utils/database-error";
import { NotificationListResponse, NotificationResponse } from "../ports/out/notification.response";

@Injectable()
export class NotificationService {
	constructor(
		@Inject(NOTIFICATION_REPOSITORY)
		readonly notificationRepository: NotificationRepository,
	) {}

	getNotifications(rawUserId: string): Effect.Effect<NotificationListResponse, DbError> {
		const { notificationRepository } = this;
		const userId = UserId.from(rawUserId);

		return Effect.gen(function* () {
			const notifications = yield* notificationRepository.findAllByUserId(userId);
			return new NotificationListResponse(notifications);
		});
	}

	markAsRead(rawUserId: string, notificationId: string): Effect.Effect<NotificationResponse, DbError | NotFoundError | DomainError> {
		const { notificationRepository } = this;

		return Effect.gen(function* () {
			const notification = yield* notificationRepository.findById(notificationId);

			// 다른 유저의 알림 접근 방지
			if (notification.userId !== rawUserId) {
				return yield* Effect.fail(
					new NotFoundError({
						message: "알림을 찾을 수 없습니다.",
						statusCode: 404,
					}),
				);
			}

			const updated = yield* NotificationLogic.markRead(notification);
			const saved = yield* notificationRepository.update(updated);
			return new NotificationResponse(saved);
		});
	}

	markAllAsRead(rawUserId: string): Effect.Effect<void, DbError> {
		const { notificationRepository } = this;
		const userId = UserId.from(rawUserId);

		return Effect.gen(function* () {
			const notifications = yield* notificationRepository.findAllByUserId(userId);
			const updated = NotificationLogic.markAllRead(notifications);
			yield* notificationRepository.updateMany(updated);
		});
	}
}
