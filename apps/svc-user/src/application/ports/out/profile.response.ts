import { ApiProperty } from "@nestjs/swagger";

export class ProfileResponse {
	@ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
	id: string;

	@ApiProperty({ example: "jeffrey@example.com" })
	email: string;

	@ApiProperty({ example: "jeffrey", nullable: true })
	nickname: string | null;

	@ApiProperty({ example: "https://cdn.example.com/avatar.png", nullable: true })
	profileImageUrl: string | null;

	@ApiProperty({ example: "Active", enum: ["Pending", "Active", "Withdrawn"] })
	status: string;

	@ApiProperty({ example: "2026-04-05T00:00:00.000Z" })
	createdAt: string;

	constructor(params: {
		id: string;
		email: string;
		nickname: string | null;
		profileImageUrl: string | null;
		status: string;
		createdAt: Date;
	}) {
		this.id = params.id;
		this.email = params.email;
		this.nickname = params.nickname;
		this.profileImageUrl = params.profileImageUrl;
		this.status = params.status;
		this.createdAt = params.createdAt.toISOString();
	}
}
