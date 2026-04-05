import { ApiProperty } from "@nestjs/swagger";

export class RegisterUserDto {
	@ApiProperty({ example: "jeffrey@example.com", description: "가입할 이메일" })
	email: string;
}

export class UpdateProfileDto {
	@ApiProperty({
		example: "jeffrey",
		description: "변경할 닉네임",
		required: false,
	})
	nickname?: string;

	@ApiProperty({
		example: "https://cdn.example.com/avatar.png",
		description: "변경할 프로필 이미지 URL",
		required: false,
	})
	profileImageUrl?: string;
}
