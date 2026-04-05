import { Inject, Injectable } from "@nestjs/common";
import { Effect } from "effect";
import { type UpdateSettingsData, UserSettingsLogic } from "src/domain/aggregates/user-settings";
import type { UserSettingsRepository } from "src/domain/repositories/user-settings.repository";
import { UserId } from "src/domain/values/user-id";
import { USER_SETTINGS_REPOSITORY } from "src/infrastructure/tokens";
import type { DbError } from "src/infrastructure/utils/database-error";
import { SettingsResponse } from "../ports/out/settings.response";

@Injectable()
export class UserSettingsService {
	constructor(
		@Inject(USER_SETTINGS_REPOSITORY)
		readonly userSettingsRepository: UserSettingsRepository,
	) {}

	getSettings(rawUserId: string): Effect.Effect<SettingsResponse, DbError> {
		const { userSettingsRepository } = this;
		const userId = UserId.from(rawUserId);

		return Effect.gen(function* () {
			const settings = yield* userSettingsRepository.findOrCreate(userId);
			return new SettingsResponse(settings);
		});
	}

	updateSettings(rawUserId: string, data: UpdateSettingsData): Effect.Effect<SettingsResponse, DbError> {
		const { userSettingsRepository } = this;
		const userId = UserId.from(rawUserId);

		return Effect.gen(function* () {
			const current = yield* userSettingsRepository.findOrCreate(userId);
			const updated = yield* UserSettingsLogic.update(current, data);
			const saved = yield* userSettingsRepository.save(updated);
			return new SettingsResponse(saved);
		});
	}
}
