import * as crypto from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { Effect, Option } from "effect";
import { CredentialLogic } from "../../domain/aggregates/credential";
import type { CredentialRepository } from "../../domain/repositories/credential.repository";
import type { TokenRepository } from "../../domain/repositories/token.repository";
import { Email } from "../../domain/values/email";
import type { ChangePasswordDto } from "../../infrastructure/adapters-api/in/auth.api.dto";
import { CREDENTIAL_REPOSITORY, MAIL_PORT, TOKEN_REPOSITORY } from "../../infrastructure/tokens";
import { DomainError, NotFoundError, UnauthorizedError } from "../../infrastructure/utils/app-error";
import { MessageResponse } from "../ports/out/auth.responses";
import type { Passport } from "../ports/out/jwt.port";
import type { MailPort } from "../ports/out/mail.port";

@Injectable()
export class PasswordService {
	constructor(
		@Inject(CREDENTIAL_REPOSITORY)
		private readonly credentialRepository: CredentialRepository,
		@Inject(TOKEN_REPOSITORY)
		private readonly tokenRepository: TokenRepository,
		@Inject(MAIL_PORT)
		private readonly mailPort: MailPort,
	) {}

	requestReset(emailStr: string): Effect.Effect<MessageResponse, any> {
		return Effect.gen(this, function* () {
			const email = yield* Email.parse(emailStr);
			const maybeCredential = yield* this.credentialRepository.findByEmail(email);

			if (Option.isNone(maybeCredential)) {
				return new MessageResponse("비밀번호 재설정 이메일을 발송했습니다.");
			}

			const credential = maybeCredential.value;
			const resetToken = crypto.randomBytes(32).toString("hex");

			yield* this.tokenRepository.savePasswordResetToken(credential.email.toString(), resetToken, 3600);
			yield* this.mailPort.sendPasswordResetLink(credential.email.toString(), resetToken);

			return new MessageResponse("비밀번호 재설정 이메일을 발송했습니다.");
		});
	}

	changePassword(passport: Passport, params: ChangePasswordDto): Effect.Effect<MessageResponse, any> {
		return Effect.gen(this, function* () {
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

			yield* this.verifyPassword(params.currentPassword, credential.passwordHash);

			const newHash = yield* this.hashPassword(params.newPassword);
			const updatedCredential = yield* CredentialLogic.changePassword(credential, newHash);

			yield* this.credentialRepository.update(updatedCredential);

			return new MessageResponse("비밀번호가 성공적으로 변경되었습니다.");
		});
	}

	hashPassword(password: string): Effect.Effect<string, DomainError> {
		return Effect.tryPromise({
			try: () => bcrypt.hash(password, 12),
			catch: (e) =>
				new DomainError({
					message: `Password hashing failed: ${e}`,
					statusCode: 500,
				}),
		});
	}

	verifyPassword(password: string, hash: string): Effect.Effect<void, UnauthorizedError> {
		return Effect.gen(this, function* () {
			const isMatch = yield* Effect.promise(() => bcrypt.compare(password, hash).catch(() => false));

			if (!isMatch) {
				return yield* Effect.fail(
					new UnauthorizedError({
						message: "이메일 또는 비밀번호가 일치하지 않습니다.",
						statusCode: 401,
					}),
				);
			}
		});
	}
}
