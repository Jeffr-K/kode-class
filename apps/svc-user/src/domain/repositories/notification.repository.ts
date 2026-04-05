import type { Effect } from "effect";
import type { NotFoundError } from "src/infrastructure/utils/app-error";
import type { DbError } from "src/infrastructure/utils/database-error";
import type { Notification } from "../aggregates/notification";
import type { UserId } from "../values/user-id";

export interface NotificationRepository {
	findAllByUserId(userId: UserId): Effect.Effect<Notification[], DbError>;
	findById(id: string): Effect.Effect<Notification, DbError | NotFoundError>;
	update(notification: Notification): Effect.Effect<Notification, DbError>;
	updateMany(notifications: Notification[]): Effect.Effect<void, DbError>;
}
