import { Inject, Injectable } from "@nestjs/common";
import { Effect, Option } from "effect";
import { CredentialLogic } from "../../domain/aggregates/credential";
import type { CredentialRepository } from "../../domain/repositories/credential.repository";
import type { TokenRepository } from "../../domain/repositories/token.repository";
import type { AccountId } from "../../domain/values/account-id";
import { Email } from "../../domain/values/email";
import type { LoginDto, LoginResponseDto } from "../../infrastructure/adapters-api/in/auth.api.dto";
import { CREDENTIAL_REPOSITORY, TOKEN_REPOSITORY } from "../../infrastructure/tokens";
import { type DomainError, NotFoundError, UnauthorizedError } from "../../infrastructure/utils/app-error";
import type { DbError } from "../../infrastructure/utils/database-error";
import type { JwtPort } from "../ports/out/jwt.port";
import type { PasswordService } from "./password.service";

@Injectable()
export class AuthService {
	constructor(
		@Inject(CREDENTIAL_REPOSITORY)
		private readonly credentialRepository: CredentialRepository,
		private readonly passwordService: PasswordService,
		private readonly jwtPort: JwtPort,
		@Inject(TOKEN_REPOSITORY)
		private readonly tokenRepository: TokenRepository,
	) {}

	login(dto: LoginDto): Effect.Effect<LoginResponseDto, UnauthorizedError | DomainError | DbError> {
		return Effect.gen(this, function* () {
			const email = yield* Email.parse(dto.email);
			const maybeCredential = yield* this.credentialRepository.findByEmail(email);

			const credential = yield* Option.match(maybeCredential, {
				onNone: () =>
					Effect.fail(
						new UnauthorizedError({
							message: "이메일 또는 비밀번호가 일치하지 않습니다.",
							statusCode: 401,
						}),
					),
				onSome: (acc) => Effect.succeed(acc),
			});

			yield* this.passwordService.verifyPassword(dto.password, credential.passwordHash);
			yield* CredentialLogic.assertActive(credential);

			const payload = {
				sub: credential.id,
				email: credential.email.toString(),
				role: credential.role,
			};

			const accessToken = this.jwtPort.signAccessToken(payload);
			const refreshToken = this.jwtPort.signRefreshToken(payload);

			// Refresh token 저장 (7일)
			yield* this.tokenRepository.saveRefreshToken(credential.id, refreshToken, 7 * 24 * 60 * 60);

			return {
				accessToken,
				refreshToken,
				credential: {
					id: credential.id.toString(),
					email: credential.email.toString(),
					role: credential.role,
				},
			};
		});
	}

	logout(accountId: AccountId): Effect.Effect<void, DbError> {
		return this.tokenRepository.deleteRefreshToken(accountId);
	}

	refresh(refreshToken: string): Effect.Effect<LoginResponseDto, UnauthorizedError | NotFoundError | DbError> {
		return Effect.gen(this, function* () {
			const passport = yield* this.jwtPort.verifyRefreshToken(refreshToken);

			if (passport.type !== "refresh") {
				return yield* Effect.fail(
					new UnauthorizedError({
						message: "유효하지 않은 토큰 타입입니다.",
						statusCode: 401,
					}),
				);
			}

			const storedToken = yield* this.tokenRepository.findRefreshToken(passport.sub);
			const isValid = yield* Option.match(storedToken, {
				onNone: () => Effect.succeed(false),
				onSome: (t) => Effect.succeed(t === refreshToken),
			});

			if (!isValid) {
				return yield* Effect.fail(
					new UnauthorizedError({
						message: "만료되거나 유효하지 않은 리프레시 토큰입니다.",
						statusCode: 401,
					}),
				);
			}

			const maybeCredential = yield* this.credentialRepository.findById(passport.sub);
			const credential = yield* Option.match(maybeCredential, {
				onNone: () =>
					Effect.fail(
						new NotFoundError({
							message: "계정을 찾을 수 없습니다.",
							statusCode: 404,
						}),
					),
				onSome: (acc) => Effect.succeed(acc),
			});

			const payload = {
				sub: credential.id,
				email: credential.email.toString(),
				role: credential.role,
			};

			const newAccessToken = this.jwtPort.signAccessToken(payload);

			return {
				accessToken: newAccessToken,
				refreshToken,
				credential: {
					id: credential.id.toString(),
					email: credential.email.toString(),
					role: credential.role,
				},
			};
		});
	}

	getMe(accountId: AccountId): Effect.Effect<
		{
			id: string;
			email: string;
			role: string;
			status: string;
			createdAt: Date;
		},
		NotFoundError | DbError
	> {
		return Effect.gen(this, function* () {
			const maybeCredential = yield* this.credentialRepository.findById(accountId);
			const credential = yield* Option.match(maybeCredential, {
				onNone: () =>
					Effect.fail(
						new NotFoundError({
							message: "계정을 찾을 수 없습니다.",
							statusCode: 404,
						}),
					),
				onSome: (acc) => Effect.succeed(acc),
			});

			return {
				id: credential.id.toString(),
				email: credential.email.toString(),
				role: credential.role,
				status: credential.status,
				createdAt: credential.createdAt,
			};
		});
	}
}
