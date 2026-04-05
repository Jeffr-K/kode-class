import { Injectable } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { Effect } from "effect";
import * as jwt from "jsonwebtoken";
import type { JwtPort, Passport } from "../../application/ports/out/jwt.port";
import { UnauthorizedError } from "../utils/app-error";

@Injectable()
export class JwtAdapter implements JwtPort {
	private readonly secret: string;
	private readonly refreshSecret: string;

	constructor(configService: ConfigService) {
		this.secret = configService.get<string>("JWT_SECRET") || "secret";
		this.refreshSecret = configService.get<string>("JWT_REFRESH_SECRET") || "refreshSecret";
	}

	signAccessToken(payload: Omit<Passport, "type">): string {
		return jwt.sign({ ...payload, type: "access" }, this.secret, {
			expiresIn: "1h",
		});
	}

	signRefreshToken(payload: Omit<Passport, "type">): string {
		return jwt.sign({ ...payload, type: "refresh" }, this.refreshSecret, {
			expiresIn: "7d",
		});
	}

	verifyAccessToken(token: string): Effect.Effect<Passport, UnauthorizedError> {
		return Effect.try({
			try: () => jwt.verify(token, this.secret) as Passport,
			catch: () =>
				new UnauthorizedError({
					message: "유효하지 않은 액세스 토큰",
					statusCode: 401,
				}),
		});
	}

	verifyRefreshToken(token: string): Effect.Effect<Passport, UnauthorizedError> {
		return Effect.try({
			try: () => jwt.verify(token, this.refreshSecret) as Passport,
			catch: () =>
				new UnauthorizedError({
					message: "유효하지 않은 리프레시 토큰",
					statusCode: 401,
				}),
		});
	}
}
