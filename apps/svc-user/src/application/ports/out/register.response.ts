import { ApiProperty } from "@nestjs/swagger";

export class RegisterResponse {
	@ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000", description: "생성된 유저 ID" })
	userId: string;

	@ApiProperty({ example: true, description: "웰컴 메일 발송 여부" })
	mailSent: boolean;

	constructor(userId: string, mailSent: boolean) {
		this.userId = userId;
		this.mailSent = mailSent;
	}
}
