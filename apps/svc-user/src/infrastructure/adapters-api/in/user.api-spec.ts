import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiParam } from "@nestjs/swagger";
import { ProfileResponse } from "src/application/ports/out/profile.response";
import { RegisterResponse } from "src/application/ports/out/register.response";
import { UpdateProfileResponse } from "src/application/ports/out/update-profile.response";
import { WithdrawResponse } from "src/application/ports/out/withdraw.response";
import { ApiUnifiedResponse } from "src/infrastructure/utils/swagger.util";

const userIdParam = ApiParam({
	name: "id",
	description: "유저 ID (UUID)",
	example: "550e8400-e29b-41d4-a716-446655440000",
});

export const UserSpec = {
	Register: () =>
		applyDecorators(
			ApiOperation({
				summary: "회원가입",
				description: "이메일 중복 체크 후 계정 생성 및 웰컴 메일 발송",
			}),
			ApiUnifiedResponse(RegisterResponse),
		),

	GetProfile: () => applyDecorators(ApiOperation({ summary: "프로필 조회" }), userIdParam, ApiUnifiedResponse(ProfileResponse)),

	UpdateProfile: () =>
		applyDecorators(
			ApiOperation({
				summary: "프로필 수정",
				description: "닉네임 또는 프로필 이미지 변경",
			}),
			userIdParam,
			ApiUnifiedResponse(UpdateProfileResponse),
		),

	Withdraw: () =>
		applyDecorators(
			ApiOperation({
				summary: "계정 탈퇴",
				description: "소프트 삭제 — 상태를 Withdrawn으로 변경",
			}),
			userIdParam,
			ApiUnifiedResponse(WithdrawResponse),
		),
};
