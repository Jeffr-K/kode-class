import { applyDecorators } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";
import { MeResponse, MessageResponse, TokenPairResponse } from "../../../application/ports/out/auth.responses";
import { ApiUnifiedResponse } from "../../utils/swagger.util";

export const AuthSpec = {
	Login: () =>
		applyDecorators(
			ApiOperation({
				summary: "로그인",
				description: "이메일/비밀번호로 인증 후 JWT 발급",
			}),
			ApiUnifiedResponse(TokenPairResponse),
		),

	Logout: () =>
		applyDecorators(
			ApiOperation({
				summary: "로그아웃",
				description: "리프레시 토큰 무효화",
			}),
			ApiUnifiedResponse(MessageResponse),
		),

	reIssueAccessToken: () =>
		applyDecorators(
			ApiOperation({
				summary: "토큰 갱신",
				description: "리프레시 토큰으로 액세스 토큰 재발행",
			}),
			ApiUnifiedResponse(TokenPairResponse),
		),

	passwordReset: () =>
		applyDecorators(
			ApiOperation({
				summary: "비밀번호 재설정 요청",
				description: "이메일로 재설정 링크 발송",
			}),
			ApiUnifiedResponse(MessageResponse),
		),

	changePassword: () =>
		applyDecorators(
			ApiOperation({
				summary: "비밀번호 변경",
				description: "현재 비밀번호 확인 후 새 비밀번호로 변경",
			}),
			ApiUnifiedResponse(MessageResponse),
		),

	verifyEmailAuthCode: () =>
		applyDecorators(
			ApiOperation({
				summary: "이메일 인증코드 검증",
				description: "발송된 6자리 코드 확인",
			}),
			ApiUnifiedResponse(MessageResponse),
		),

	verifyEmail: () =>
		applyDecorators(
			ApiOperation({
				summary: "이메일 인증 완료",
				description: "이메일 인증 상태를 활성화",
			}),
			ApiUnifiedResponse(MessageResponse),
		),

	verifyMyToken: () =>
		applyDecorators(
			ApiOperation({
				summary: "내 정보 조회 (토큰 검증)",
				description: "현재 주입된 토큰의 사용자 정보 반환",
			}),
			ApiUnifiedResponse(MeResponse),
		),
};
