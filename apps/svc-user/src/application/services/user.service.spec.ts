/**
 * UserService 테스트 — Effect 기반 의존성 주입의 위력 증명
 *
 * 핵심 포인트:
 *   1. jest.mock, jest.fn() 대신 인터페이스를 만족하는 Plain Object를 사용한다.
 *   2. 각 테스트 케이스는 Effect.succeed / Effect.fail 을 반환하는 함수를
 *      직접 넘김으로써 "이 시나리오에서 DB가 어떻게 동작하는가"를 선언한다.
 *   3. 시나리오 전환 비용이 0에 가깝다 — 객체 리터럴 한 줄 변경으로 충분.
 */
import { Effect, Either, Option } from "effect";
import type { User } from "src/domain/aggregates/user";
import type { UserRepository } from "src/domain/repositories/user.repository";
import { Email } from "src/domain/values/email";
import { UserId } from "src/domain/values/user-id";
import { type ConflictError, type DomainError, NotFoundError } from "src/infrastructure/utils/app-error";
import { DbError, QueueError } from "src/infrastructure/utils/database-error";
import type { MailPort } from "../ports/out/mailer.port";
import { RegisterResponse } from "../ports/out/register.response";
import { UserService } from "./user.service";

// ---------------------------------------------------------------------------
// 테스트 픽스처 — 공통으로 쓸 Active 유저 객체
// ---------------------------------------------------------------------------
const activeUser: User = {
	id: UserId.from("user-uuid-1"),
	email: Email.unsafeFrom("jeffrey@example.com"),
	nickname: null,
	profileImageUrl: null,
	state: { _tag: "Active", activatedAt: new Date("2026-01-01") },
	createdAt: new Date("2026-01-01"),
};

// ---------------------------------------------------------------------------
// 헬퍼: mock repository / mailPort 팩토리
//
// Partial 구현을 지원하고, 나머지는 호출 시 에러를 던지도록 하여
// "사용하지 않는 메서드에 대한 stub을 만들지 않아도 된다"는 원칙을 지킨다.
// ---------------------------------------------------------------------------
function makeRepo(overrides: Partial<UserRepository>): UserRepository {
	// `() => never` 는 TS에서 모든 함수 타입과 호환된다 (never은 bottom type).
	// 테스트에서 호출되면 즉시 실패 → "이 시나리오에서 불필요한 메서드가 실수로 호출됨"을 탐지.
	const noop = (): never => {
		throw new Error("이 메서드는 이 테스트에서 호출되면 안 됩니다");
	};
	return {
		findByEmail: noop,
		findById: noop,
		save: noop,
		update: noop,
		...overrides,
	};
}

function makeMail(overrides?: Partial<MailPort>): MailPort {
	return {
		sendWelcomeMail: () => Effect.void,
		...overrides,
	};
}

// ---------------------------------------------------------------------------
// register
// ---------------------------------------------------------------------------
describe("UserService.register", () => {
	it("정상 흐름: 저장 성공 + 메일 발송 성공 → RegisterResponse(mailSent: true)", async () => {
		const service = new UserService(
			makeRepo({
				findByEmail: () => Effect.succeed(Option.none()),
				save: (user) => Effect.succeed(user),
			}),
			makeMail({ sendWelcomeMail: () => Effect.void }),
		);

		const result = await Effect.runPromise(service.register("jeffrey@example.com").pipe(Effect.either));

		expect(Either.isRight(result)).toBe(true);
		if (Either.isRight(result)) {
			expect(result.right).toBeInstanceOf(RegisterResponse);
			expect(result.right.mailSent).toBe(true);
			expect(typeof result.right.userId).toBe("string");
		}
	});

	it("이메일 중복: findByEmail이 Some를 반환하면 ConflictError(409)", async () => {
		const service = new UserService(
			makeRepo({
				findByEmail: () => Effect.succeed(Option.some(activeUser)),
			}),
			makeMail(),
		);

		const result = await Effect.runPromise(service.register("jeffrey@example.com").pipe(Effect.either));

		expect(Either.isLeft(result)).toBe(true);
		if (Either.isLeft(result)) {
			expect(result.left._tag).toBe("ConflictError");
			expect((result.left as ConflictError).statusCode).toBe(409);
		}
	});

	it("DB 저장 실패: save가 DbError를 반환하면 그대로 전파된다", async () => {
		const service = new UserService(
			makeRepo({
				findByEmail: () => Effect.succeed(Option.none()),
				save: () => Effect.fail(new DbError({ message: "DB 연결 실패", statusCode: 500 })),
			}),
			makeMail(),
		);

		const result = await Effect.runPromise(service.register("new@example.com").pipe(Effect.either));

		expect(Either.isLeft(result)).toBe(true);
		if (Either.isLeft(result)) {
			expect(result.left._tag).toBe("DbError");
		}
	});

	it("메일 큐 타임아웃: sendWelcomeMail이 QueueError를 반환해도 가입은 성공하고 mailSent: false", async () => {
		// Effect 설계 포인트:
		//   service 내부에서 mailPort.sendWelcomeMail().pipe(Effect.orElse(() => Effect.succeed(false)))
		//   로 메일 실패를 흡수하므로 전체 Effect는 성공한다.
		const service = new UserService(
			makeRepo({
				findByEmail: () => Effect.succeed(Option.none()),
				save: (user) => Effect.succeed(user),
			}),
			makeMail({
				sendWelcomeMail: () =>
					Effect.fail(
						new QueueError({
							message: "MAIL_QUEUE_TIMEOUT: Redis did not respond in 3s",
							statusCode: 408,
						}),
					),
			}),
		);

		const result = await Effect.runPromise(service.register("new@example.com").pipe(Effect.either));

		expect(Either.isRight(result)).toBe(true);
		if (Either.isRight(result)) {
			expect(result.right.mailSent).toBe(false); // 메일 실패 → false
		}
	});

	it("잘못된 이메일 형식: DomainError(422)를 반환한다", async () => {
		const service = new UserService(
			makeRepo({
				findByEmail: () => Effect.succeed(Option.none()),
			}),
			makeMail(),
		);

		const result = await Effect.runPromise(service.register("not-an-email").pipe(Effect.either));

		expect(Either.isLeft(result)).toBe(true);
		if (Either.isLeft(result)) {
			expect(result.left._tag).toBe("DomainError");
			expect((result.left as DomainError).statusCode).toBe(422);
		}
	});
});

// ---------------------------------------------------------------------------
// getProfile
// ---------------------------------------------------------------------------
describe("UserService.getProfile", () => {
	it("존재하는 유저 ID → ProfileResponse 반환", async () => {
		const service = new UserService(makeRepo({ findById: () => Effect.succeed(activeUser) }), makeMail());

		const result = await Effect.runPromise(service.getProfile("user-uuid-1").pipe(Effect.either));

		expect(Either.isRight(result)).toBe(true);
		if (Either.isRight(result)) {
			expect(result.right.id).toBe("user-uuid-1");
			expect(result.right.email).toBe("jeffrey@example.com");
			expect(result.right.status).toBe("Active");
		}
	});

	it("존재하지 않는 ID → NotFoundError(404)", async () => {
		const service = new UserService(
			makeRepo({
				findById: () => Effect.fail(new NotFoundError({ message: "없음", statusCode: 404 })),
			}),
			makeMail(),
		);

		const result = await Effect.runPromise(service.getProfile("ghost-id").pipe(Effect.either));

		expect(Either.isLeft(result)).toBe(true);
		if (Either.isLeft(result)) {
			expect(result.left._tag).toBe("NotFoundError");
		}
	});
});

// ---------------------------------------------------------------------------
// updateProfile
// ---------------------------------------------------------------------------
describe("UserService.updateProfile", () => {
	it("닉네임 변경 성공 → UpdateProfileResponse 반환", async () => {
		const service = new UserService(
			makeRepo({
				findById: () => Effect.succeed(activeUser),
				update: (user) => Effect.succeed(user),
			}),
			makeMail(),
		);

		const result = await Effect.runPromise(service.updateProfile("user-uuid-1", { nickname: "jeffrey" }).pipe(Effect.either));

		expect(Either.isRight(result)).toBe(true);
		if (Either.isRight(result)) {
			expect(result.right.nickname).toBe("jeffrey");
		}
	});

	it("Withdrawn 유저 수정 시도 → DomainError(422)", async () => {
		const withdrawnUser: User = {
			...activeUser,
			state: { _tag: "Withdrawn", withdrawnAt: new Date() },
		};
		const service = new UserService(makeRepo({ findById: () => Effect.succeed(withdrawnUser) }), makeMail());

		const result = await Effect.runPromise(service.updateProfile("user-uuid-1", { nickname: "hacker" }).pipe(Effect.either));

		expect(Either.isLeft(result)).toBe(true);
		if (Either.isLeft(result)) {
			expect(result.left._tag).toBe("DomainError");
			expect((result.left as DomainError).statusCode).toBe(422);
		}
	});
});

// ---------------------------------------------------------------------------
// withdraw
// ---------------------------------------------------------------------------
describe("UserService.withdraw", () => {
	it("Active 유저 탈퇴 성공 → WithdrawResponse 반환", async () => {
		const service = new UserService(
			makeRepo({
				findById: () => Effect.succeed(activeUser),
				update: (user) => Effect.succeed(user),
			}),
			makeMail(),
		);

		const result = await Effect.runPromise(service.withdraw("user-uuid-1").pipe(Effect.either));

		expect(Either.isRight(result)).toBe(true);
		if (Either.isRight(result)) {
			expect(result.right.userId).toBe("user-uuid-1");
			expect(typeof result.right.withdrawnAt).toBe("string"); // ISO string
		}
	});

	it("이미 탈퇴한 유저 → DomainError(409)", async () => {
		const alreadyWithdrawn: User = {
			...activeUser,
			state: { _tag: "Withdrawn", withdrawnAt: new Date() },
		};
		const service = new UserService(makeRepo({ findById: () => Effect.succeed(alreadyWithdrawn) }), makeMail());

		const result = await Effect.runPromise(service.withdraw("user-uuid-1").pipe(Effect.either));

		expect(Either.isLeft(result)).toBe(true);
		if (Either.isLeft(result)) {
			expect(result.left._tag).toBe("DomainError");
			expect((result.left as DomainError).statusCode).toBe(409);
		}
	});
});
