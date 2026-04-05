import { ApiProperty } from "@nestjs/swagger";

export class UpdateSettingsDto {
	@ApiProperty({ required: false, example: true })
	emailOnEnrollment?: boolean;

	@ApiProperty({ required: false, example: true })
	emailOnCourseUpdate?: boolean;

	@ApiProperty({ required: false, example: true })
	emailOnQnaAnswer?: boolean;

	@ApiProperty({ required: false, example: true })
	emailOnReviewReply?: boolean;

	@ApiProperty({ required: false, example: false })
	emailMarketing?: boolean;

	@ApiProperty({ required: false, example: true })
	pushNotifications?: boolean;

	@ApiProperty({ required: false, example: true })
	profilePublic?: boolean;

	@ApiProperty({ required: false, example: true })
	enrollmentPublic?: boolean;
}
