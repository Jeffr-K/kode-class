import { type CanActivate, type ExecutionContext, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { Effect, pipe } from "effect";
import type { JwtPort } from "../../application/ports/out/jwt.port";
import { JWT_PORT } from "../../infrastructure/tokens";

@Injectable()
export class AuthGuard implements CanActivate {
	constructor(
		@Inject(JWT_PORT)
		private readonly jwtPort: JwtPort,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const request = context.switchToHttp().getRequest();
		const token = this.extractTokenFromHeader(request);

		if (!token) {
			throw new UnauthorizedException("인증 토큰이 없습니다.");
		}

		return pipe(
			this.jwtPort.verifyAccessToken(token),
			Effect.match({
				onFailure: (err) => {
					throw new UnauthorizedException(err.message || "유효하지 않은 인증 토큰입니다.");
				},
				onSuccess: (passport) => {
					request.user = passport;
					return true;
				},
			}),
			Effect.runPromise,
		);
	}

	private extractTokenFromHeader(request: any): string | undefined {
		const [type, token] = request.headers.authorization?.split(" ") ?? [];
		return type === "Bearer" ? token : undefined;
	}
}
