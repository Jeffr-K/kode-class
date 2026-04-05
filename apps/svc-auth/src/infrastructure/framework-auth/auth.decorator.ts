import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { Passport } from "../../application/ports/out/jwt.port";

/**
 * AuthGuard에서 추출된 Passport(인증서) 정보를 가져오는 데코레이터
 */
export const Authenticated = createParamDecorator((_data: unknown, ctx: ExecutionContext): Passport => {
	const request = ctx.switchToHttp().getRequest();
	return request.user;
});
