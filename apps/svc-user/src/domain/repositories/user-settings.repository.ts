import type { Effect } from "effect";
import type { DbError } from "src/infrastructure/utils/database-error";
import type { UserSettings } from "../aggregates/user-settings";
import type { UserId } from "../values/user-id";

export interface UserSettingsRepository {
	/** 설정이 없으면 기본값 자동 생성 후 반환 */
	findOrCreate(userId: UserId): Effect.Effect<UserSettings, DbError>;
	save(settings: UserSettings): Effect.Effect<UserSettings, DbError>;
}
