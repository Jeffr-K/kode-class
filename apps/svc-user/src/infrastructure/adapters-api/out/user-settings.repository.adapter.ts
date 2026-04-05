import { Injectable } from "@nestjs/common";
import { Effect } from "effect";
import type { UserSettings } from "src/domain/aggregates/user-settings";
import { UserSettingsLogic } from "src/domain/aggregates/user-settings";
import type { UserSettingsRepository } from "src/domain/repositories/user-settings.repository";
import type { UserId } from "src/domain/values/user-id";
import type { DbError } from "src/infrastructure/utils/database-error";

@Injectable()
export class InMemoryUserSettingsRepositoryAdapter implements UserSettingsRepository {
	private readonly store = new Map<string, UserSettings>();

	findOrCreate(userId: UserId): Effect.Effect<UserSettings, DbError> {
		const existing = this.store.get(userId);
		if (existing) return Effect.succeed(existing);

		const defaults = UserSettingsLogic.defaultFor(userId);
		this.store.set(userId, defaults);
		return Effect.succeed(defaults);
	}

	save(settings: UserSettings): Effect.Effect<UserSettings, DbError> {
		this.store.set(settings.userId, settings);
		return Effect.succeed(settings);
	}
}
