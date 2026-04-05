import { Inject, Injectable } from "@nestjs/common";
import { Effect, Option } from "effect";
import { UserLogic } from "src/domain/aggregates/user";
import type { UserRepository } from "src/domain/repositories/user.repository";
import { Email } from "src/domain/values/email";
import { UserId } from "src/domain/values/user-id";
import { MAIL_PORT, USER_REPOSITORY } from "src/infrastructure/tokens";
import { ConflictError, type DomainError, type NotFoundError } from "src/infrastructure/utils/app-error";
import type { DbError, QueueError } from "src/infrastructure/utils/database-error";
import type { MailPort } from "../ports/out/mailer.port";
import { ProfileResponse } from "../ports/out/profile.response";
import { RegisterResponse } from "../ports/out/register.response";
import { UpdateProfileResponse } from "../ports/out/update-profile.response";
import { WithdrawResponse } from "../ports/out/withdraw.response";

@Injectable()
export class UserService {
	constructor(
		@Inject(USER_REPOSITORY)
		readonly userRepository: UserRepository,
		@Inject(MAIL_PORT)
		readonly mailPort: MailPort,
	) {}

	// -------------------------------------------------------------------------
	// 회원가입
	//
	// 흐름: 이메일 중복 체크 → 도메인 생성(Pending) → 활성화(Active)
	//       → DB 저장 → 웰컴 메일 큐 등록 → 응답
	//
	// 설계 포인트: 메일 큐 실패는 가입을 막지 않는다. mailSent: false 로 처리.
	// -------------------------------------------------------------------------
	register(rawEmail: string): Effect.Effect<RegisterResponse, DbError | QueueError | ConflictError | DomainError> {
		const { userRepository, mailPort } = this;

		return Effect.gen(function* () {
			// 1. Application boundary: string → Email VO (검증 + 정규화)
			//    이 이후 코드에서 email은 "검증된 이메일"임이 타입으로 보장된다.
			const email = yield* Email.parse(rawEmail);

			// 2. 이메일 중복 체크
			const maybeExisting = yield* userRepository.findByEmail(email);
			if (Option.isSome(maybeExisting)) {
				return yield* Effect.fail(
					new ConflictError({
						message: `이미 사용 중인 이메일입니다: ${email}`,
						statusCode: 409,
					}),
				);
			}

			// 3. 도메인 생성 (Pending) → 즉시 활성화 (Active)
			//    UserLogic.create 는 이제 검증 없이 구성만 담당한다.
			const pendingUser = yield* UserLogic.create({
				id: UserId.from(crypto.randomUUID()),
				email,
			});
			const activeUser = yield* UserLogic.activate(pendingUser);

			// 4. DB 저장
			const savedUser = yield* userRepository.save(activeUser);

			// 5. 웰컴 메일 큐 등록 — 실패해도 가입 자체는 성공
			const mailSent = yield* mailPort.sendWelcomeMail(email).pipe(
				Effect.map(() => true),
				Effect.orElse(() => Effect.succeed(false)),
			);

			return new RegisterResponse(savedUser.id, mailSent);
		});
	}

	// -------------------------------------------------------------------------
	// 프로필 조회
	// -------------------------------------------------------------------------
	getProfile(userId: string): Effect.Effect<ProfileResponse, DbError | NotFoundError> {
		const { userRepository } = this;

		return Effect.gen(function* () {
			const user = yield* userRepository.findById(userId);

			return new ProfileResponse({
				id: user.id,
				email: user.email,
				nickname: user.nickname,
				profileImageUrl: user.profileImageUrl,
				status: user.state._tag,
				createdAt: user.createdAt,
			});
		});
	}

	// -------------------------------------------------------------------------
	// 프로필 수정
	//
	// 설계 포인트: Withdrawn 유저 수정 시도는 UserLogic.updateProfile에서
	//             DomainError를 반환. 서비스 레이어는 이를 그대로 전파.
	// -------------------------------------------------------------------------
	updateProfile(userId: string, data: { nickname?: string; profileImageUrl?: string }): Effect.Effect<UpdateProfileResponse, DbError | NotFoundError | DomainError> {
		const { userRepository } = this;

		return Effect.gen(function* () {
			const user = yield* userRepository.findById(userId);
			const updatedUser = yield* UserLogic.updateProfile(user, data);
			const savedUser = yield* userRepository.update(updatedUser);

			return new UpdateProfileResponse({
				id: savedUser.id,
				nickname: savedUser.nickname,
				profileImageUrl: savedUser.profileImageUrl,
			});
		});
	}

	// -------------------------------------------------------------------------
	// 계정 탈퇴 (Soft Delete)
	//
	// 설계 포인트: 이미 탈퇴한 유저에 대한 재요청은 DomainError(409)
	// -------------------------------------------------------------------------
	withdraw(userId: string): Effect.Effect<WithdrawResponse, DbError | NotFoundError | DomainError> {
		const { userRepository } = this;

		return Effect.gen(function* () {
			const user = yield* userRepository.findById(userId);
			const withdrawnUser = yield* UserLogic.withdraw(user);
			const savedUser = yield* userRepository.update(withdrawnUser);

			const withdrawnAt = savedUser.state._tag === "Withdrawn" ? savedUser.state.withdrawnAt : new Date();

			return new WithdrawResponse(savedUser.id, withdrawnAt);
		});
	}
}
