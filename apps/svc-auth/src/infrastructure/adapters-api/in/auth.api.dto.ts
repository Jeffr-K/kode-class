import { ApiProperty } from "@nestjs/swagger";

export class LoginDto {
	@ApiProperty({ example: "jeffrey@example.com", description: "로그인 이메일" })
	email: string;

	@ApiProperty({ example: "password123!", description: "비밀번호" })
	password: string;
}

export class LoginResponseDto {
	@ApiProperty({ description: "Access Token" })
	accessToken: string;

	@ApiProperty({ description: "Refresh Token" })
	refreshToken: string;

	@ApiProperty({ description: "계정 정보" })
	credential: {
		id: string;
		email: string;
		role: string;
	};
}

export class PasswordResetDto {
	@ApiProperty({
		example: "jeffrey@example.com",
		description: "비밀번호 재설정 요청 이메일",
	})
	email: string;
}

export class ChangePasswordDto {
	@ApiProperty({
		example: "550e8400-e29b-41d4-a716-446655440000",
		description: "계정 ID",
	})
	accountId: string;

	@ApiProperty({ example: "old-password!", description: "현재 비밀번호" })
	currentPassword: string;

	@ApiProperty({ example: "new-password!", description: "새 비밀번호" })
	newPassword: string;
}

export class VerifyEmailDto {
	@ApiProperty({ example: "jeffrey@example.com", description: "이메일" })
	email: string;

	@ApiProperty({ example: "123456", description: "인증코드" })
	code: string;
}
