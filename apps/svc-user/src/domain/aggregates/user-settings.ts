import { Effect } from "effect";
import type { UserId } from "../values/user-id";

// ---------------------------------------------------------------------------
// Aggregate — 유저별 알림/개인정보 설정
// ---------------------------------------------------------------------------
export interface UserSettings {
	readonly userId: UserId;
	// 이메일 알림
	readonly emailOnEnrollment: boolean;
	readonly emailOnCourseUpdate: boolean;
	readonly emailOnQnaAnswer: boolean;
	readonly emailOnReviewReply: boolean;
	readonly emailMarketing: boolean;
	// 푸시 알림
	readonly pushNotifications: boolean;
	// 개인정보 공개 설정
	readonly profilePublic: boolean;
	readonly enrollmentPublic: boolean;
	readonly updatedAt: Date;
}

export type UpdateSettingsData = Partial<Omit<UserSettings, "userId" | "updatedAt">>;

// ---------------------------------------------------------------------------
// Logic
// ---------------------------------------------------------------------------
export const UserSettingsLogic = {
	/** 신규 유저의 기본 설정 생성 */
	defaultFor(userId: UserId): UserSettings {
		return {
			userId,
			emailOnEnrollment: true,
			emailOnCourseUpdate: true,
			emailOnQnaAnswer: true,
			emailOnReviewReply: true,
			emailMarketing: false,
			pushNotifications: true,
			profilePublic: true,
			enrollmentPublic: true,
			updatedAt: new Date(),
		};
	},

	/** 설정 변경 (변경된 필드만 적용) */
	update(settings: UserSettings, data: UpdateSettingsData): Effect.Effect<UserSettings, never> {
		return Effect.succeed({
			...settings,
			...data,
			updatedAt: new Date(),
		});
	},
} as const;
