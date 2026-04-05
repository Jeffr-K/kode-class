import { ApiProperty } from "@nestjs/swagger";

export class WithdrawResponse {
	@ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
	userId: string;

	@ApiProperty({ example: "2026-04-05T00:00:00.000Z" })
	withdrawnAt: string;

	constructor(userId: string, withdrawnAt: Date) {
		this.userId = userId;
		this.withdrawnAt = withdrawnAt.toISOString();
	}
}
