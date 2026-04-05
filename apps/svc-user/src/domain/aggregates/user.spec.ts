/**
 * UserLogic 순수 함수 테스트
 *
 * 핵심 포인트:
 *   - 단 한 줄의 mock도 없다.
 *   - Effect.runSync / Effect.runSyncExit 만으로 도메인 불변식을 검증한다.
 *   - UserLogic.create 는 이제 Email 타입을 받으므로 이메일 검증 테스트가 여기 없다.
 *     → Email VO 단위 테스트로 분리됨.
 */
import { Cause, Effect, Exit, Option } from "effect";
import { Email } from "../values/email";
import { UserId } from "../values/user-id";
import type { ActiveState } from "./user";
import { UserLogic } from "./user";

// ---------------------------------------------------------------------------
// 헬퍼
// ---------------------------------------------------------------------------
function makeActiveUser(overrides?: { email?: string; id?: string }) {
	return Effect.runSync(
		Effect.gen(function* () {
			const pending = yield* UserLogic.create({
				id: UserId.from(overrides?.id ?? "test-id"),
				email: Email.unsafeFrom(overrides?.email ?? "test@example.com"),
			});
			return yield* UserLogic.activate(pending);
		}),
	);
}

/** Exit.Failure 에서 타입 안전하게 에러를 추출 */
function extractError<E>(exit: Exit.Exit<unknown, E>): E {
	if (!Exit.isFailure(exit)) throw new Error("Exit is not a failure");
	return Option.getOrThrow(Cause.failureOption(exit.cause));
}

// ---------------------------------------------------------------------------
// Email Value Object
// ---------------------------------------------------------------------------
describe("Email.parse", () => {
	it("유효한 이메일을 파싱하고 소문자로 정규화한다", () => {
		const email = Effect.runSync(Email.parse("HELLO@kode.CLASS"));
		expect(email).toBe("hello@kode.class");
	});

	it("@ 없는 문자열은 DomainError(422)를 반환한다", () => {
		const exit = Effect.runSyncExit(Email.parse("not-an-email"));
		expect(Exit.isFailure(exit)).toBe(true);

		const err = extractError(exit);
		expect(err._tag).toBe("DomainError");
		expect(err.statusCode).toBe(422);
	});

	it("공백만 있는 문자열은 DomainError를 반환한다", () => {
		const exit = Effect.runSyncExit(Email.parse("   "));
		expect(Exit.isFailure(exit)).toBe(true);
	});
});

// ---------------------------------------------------------------------------
// UserLogic.create
// ---------------------------------------------------------------------------
describe("UserLogic.create", () => {
	it("Email VO를 받아 Pending 유저를 생성한다", () => {
		const user = Effect.runSync(
			UserLogic.create({
				id: UserId.from("id-1"),
				email: Email.unsafeFrom("hello@kode.class"),
			}),
		);

		expect(user.email).toBe("hello@kode.class");
		expect(user.id).toBe("id-1");
		expect(user.state._tag).toBe("Pending");
		expect(user.nickname).toBeNull();
	});
});

// ---------------------------------------------------------------------------
// UserLogic.activate
// ---------------------------------------------------------------------------
describe("UserLogic.activate", () => {
	it("Pending → Active 상태 전이가 성공한다", () => {
		const pending = Effect.runSync(
			UserLogic.create({
				id: UserId.from("id-2"),
				email: Email.unsafeFrom("a@b.com"),
			}),
		);
		const active = Effect.runSync(UserLogic.activate(pending));

		expect(active.state._tag).toBe("Active");
		// 타입 narrowing — as any 없이 activatedAt 접근
		if (active.state._tag === "Active") {
			expect((active.state as ActiveState).activatedAt).toBeInstanceOf(Date);
		}
	});

	it("Active 유저를 다시 activate 하면 DomainError를 반환한다", () => {
		const exit = Effect.runSyncExit(UserLogic.activate(makeActiveUser()));
		expect(Exit.isFailure(exit)).toBe(true);
		expect(extractError(exit)._tag).toBe("DomainError");
	});
});

// ---------------------------------------------------------------------------
// UserLogic.withdraw
// ---------------------------------------------------------------------------
describe("UserLogic.withdraw", () => {
	it("Active 유저를 탈퇴시키면 Withdrawn 상태가 된다", () => {
		const withdrawn = Effect.runSync(UserLogic.withdraw(makeActiveUser()));
		expect(withdrawn.state._tag).toBe("Withdrawn");
		if (withdrawn.state._tag === "Withdrawn") {
			expect(withdrawn.state.withdrawnAt).toBeInstanceOf(Date);
		}
	});

	it("이미 탈퇴한 유저를 다시 탈퇴시키면 DomainError(409)를 반환한다", () => {
		const withdrawn = Effect.runSync(UserLogic.withdraw(makeActiveUser()));
		const exit = Effect.runSyncExit(UserLogic.withdraw(withdrawn));

		expect(Exit.isFailure(exit)).toBe(true);
		const err = extractError(exit);
		expect(err._tag).toBe("DomainError");
		expect(err.statusCode).toBe(409);
	});
});

// ---------------------------------------------------------------------------
// UserLogic.updateProfile
// ---------------------------------------------------------------------------
describe("UserLogic.updateProfile", () => {
	it("Active 유저의 닉네임과 프로필 이미지를 수정한다", () => {
		const active = makeActiveUser();
		const updated = Effect.runSync(
			UserLogic.updateProfile(active, {
				nickname: "jeffrey",
				profileImageUrl: "https://cdn.example.com/img.png",
			}),
		);

		expect(updated.nickname).toBe("jeffrey");
		expect(updated.profileImageUrl).toBe("https://cdn.example.com/img.png");
		expect(updated.email).toBe(active.email);
		expect(updated.state._tag).toBe("Active");
	});

	it("일부 필드만 전달하면 나머지는 기존 값을 유지한다", () => {
		const active = makeActiveUser();
		const withNickname = Effect.runSync(UserLogic.updateProfile(active, { nickname: "first" }));
		const updated = Effect.runSync(
			UserLogic.updateProfile(withNickname, {
				profileImageUrl: "https://x.com/img.png",
			}),
		);

		expect(updated.nickname).toBe("first");
		expect(updated.profileImageUrl).toBe("https://x.com/img.png");
	});

	it("Withdrawn 유저의 프로필 수정은 DomainError(422)를 반환한다", () => {
		const withdrawn = Effect.runSync(UserLogic.withdraw(makeActiveUser()));
		const exit = Effect.runSyncExit(UserLogic.updateProfile(withdrawn, { nickname: "hacker" }));

		expect(Exit.isFailure(exit)).toBe(true);
		const err = extractError(exit);
		expect(err._tag).toBe("DomainError");
		expect(err.statusCode).toBe(422);
	});
});
