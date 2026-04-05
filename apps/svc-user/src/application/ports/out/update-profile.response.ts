import { ApiProperty } from "@nestjs/swagger";

export class UpdateProfileResponse {
	@ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
	id: string;

	@ApiProperty({ example: "new-nickname", nullable: true })
	nickname: string | null;

	@ApiProperty({ example: "https://cdn.example.com/avatar.png", nullable: true })
	profileImageUrl: string | null;

	constructor(params: {
		id: string;
		nickname: string | null;
		profileImageUrl: string | null;
	}) {
		this.id = params.id;
		this.nickname = params.nickname;
		this.profileImageUrl = params.profileImageUrl;
	}
}
