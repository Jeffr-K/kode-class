import { createParamDecorator, type ExecutionContext, UnauthorizedException } from "@nestjs/common";

/**
 * @CurrentUser() 파라미터 데코레이터
 *
 * API Gateway가 JWT를 검증한 뒤 `X-User-Id` 헤더로 유저 ID를 전달한다고 가정.
 * svc-auth 연동 후에는 JWT Guard + @CurrentUser() 조합으로 교체 예정.
 *
 * 개발/테스트: 요청 헤더에 `X-User-Id: <uuid>` 를 직접 추가해 사용.
 */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
	const request = ctx.switchToHttp().getRequest<{ headers: Record<string, string> }>();
	const userId = request.headers["x-user-id"];
	if (!userId) {
		throw new UnauthorizedException("X-User-Id 헤더가 없습니다. 로그인이 필요합니다.");
	}
	return userId;
});
