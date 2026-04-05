import { ApiProperty } from "@nestjs/swagger";
import type { Credential, Role } from "src/domain/aggregates/credential";

export class TokenPairResponse {
	@ApiProperty({ description: "Access Token (15분)" })
	accessToken: string;

	@ApiProperty({ description: "Refresh Token (7일)" })
	refreshToken: string;

	constructor(accessToken: string, refreshToken: string) {
		this.accessToken = accessToken;
		this.refreshToken = refreshToken;
	}
}

export class RegisterResponse {
	@ApiProperty({ description: "계정 ID (UUID)" })
	accountId: string;

	@ApiProperty({ description: "이메일" })
	email: string;

	@ApiProperty({ description: "Access Token" })
	accessToken: string;

	@ApiProperty({ description: "Refresh Token" })
	refreshToken: string;

	constructor(accountId: string, email: string, accessToken: string, refreshToken: string) {
		this.accountId = accountId;
		this.email = email;
		this.accessToken = accessToken;
		this.refreshToken = refreshToken;
	}
}

export class MeResponse {
	@ApiProperty({ description: "계정 ID" })
	accountId: string;

	@ApiProperty({ description: "이메일" })
	email: string;

	@ApiProperty({ description: "권한" })
	role: Role;

	@ApiProperty({ description: "이메일 인증 여부" })
	isEmailVerified: boolean;

	constructor(account: Credential) {
		this.accountId = account.id.toString();
		this.email = account.email.toString();
		this.role = account.role;
		this.isEmailVerified = account.isEmailVerified;
	}
}

export class MessageResponse {
	@ApiProperty()
	message: string;

	constructor(message: string) {
		this.message = message;
	}
}
