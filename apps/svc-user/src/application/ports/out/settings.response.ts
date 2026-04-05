import { ApiProperty } from "@nestjs/swagger";
import type { UserSettings } from "src/domain/aggregates/user-settings";

export class SettingsResponse {
	@ApiProperty({ example: true })
	emailOnEnrollment: boolean;

	@ApiProperty({ example: true })
	emailOnCourseUpdate: boolean;

	@ApiProperty({ example: true })
	emailOnQnaAnswer: boolean;

	@ApiProperty({ example: true })
	emailOnReviewReply: boolean;

	@ApiProperty({ example: false })
	emailMarketing: boolean;

	@ApiProperty({ example: true })
	pushNotifications: boolean;

	@ApiProperty({ example: true })
	profilePublic: boolean;

	@ApiProperty({ example: true })
	enrollmentPublic: boolean;

	@ApiProperty({ example: "2026-04-05T00:00:00.000Z" })
	updatedAt: string;

	constructor(s: UserSettings) {
		this.emailOnEnrollment = s.emailOnEnrollment;
		this.emailOnCourseUpdate = s.emailOnCourseUpdate;
		this.emailOnQnaAnswer = s.emailOnQnaAnswer;
		this.emailOnReviewReply = s.emailOnReviewReply;
		this.emailMarketing = s.emailMarketing;
		this.pushNotifications = s.pushNotifications;
		this.profilePublic = s.profilePublic;
		this.enrollmentPublic = s.enrollmentPublic;
		this.updatedAt = s.updatedAt.toISOString();
	}
}
