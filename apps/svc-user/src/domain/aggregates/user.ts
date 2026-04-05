import { Effect } from "effect";
import { DomainError } from "src/infrastructure/utils/app-error";
import type { Email } from "../values/email";
import type { UserId } from "../values/user-id";

// ---------------------------------------------------------------------------
// State ADT — 유저의 라이프사이클 상태
// ---------------------------------------------------------------------------
export type PendingState = { readonly _tag: "Pending" };
export type ActiveState = {
	readonly _tag: "Active";
	readonly activatedAt: Date;
};
export type WithdrawnState = {
	readonly _tag: "Withdrawn";
	readonly withdrawnAt: Date;
};

export type UserState = PendingState | ActiveState | WithdrawnState;

// ---------------------------------------------------------------------------
// User Aggregate — 불변 데이터 구조
//
// email: Email     ← 일반 string 이 아님. 타입 수준에서 "검증된 이메일" 보장.
// id: UserId       ← 타입 수준에서 다른 도메인 ID와 혼용 방지.
// ---------------------------------------------------------------------------
export interface User {
	readonly id: UserId;
	readonly email: Email;
	readonly nickname: string | null;
	readonly profileImageUrl: string | null;
	readonly state: UserState;
	readonly createdAt: Date;
}

// ---------------------------------------------------------------------------
// UserLogic — 상태 전이를 담당하는 순수 함수 모음
//
// 변경 포인트:
//   - create() 에서 이메일 검증 로직이 제거됐다.
//   - 매개변수 타입이 `Email` 이므로 이미 검증된 값만 받는다.
//   - "검증은 어디서?" → Application Service 경계에서 Email.parse() 호출.
// ---------------------------------------------------------------------------
export const UserLogic = {
	/**
	 * 신규 User Aggregate 생성 (Pending 상태)
	 *
	 * email: Email 타입을 받으므로 내부 검증 불필요.
	 * 이 함수는 이제 구성(construction)만 담당한다.
	 */
	create(params: { id: UserId; email: Email }): Effect.Effect<User, never> {
		const user: User = {
			id: params.id,
			email: params.email,
			nickname: null,
			profileImageUrl: null,
			state: { _tag: "Pending" },
			createdAt: new Date(),
		};
		return Effect.succeed(user);
	},

	/**
	 * Pending → Active 상태 전이
	 */
	activate(user: User): Effect.Effect<User, DomainError> {
		if (user.state._tag !== "Pending") {
			return Effect.fail(
				new DomainError({
					message: `활성화할 수 없는 상태입니다: ${user.state._tag}`,
					statusCode: 422,
				}),
			);
		}
		return Effect.succeed({
			...user,
			state: { _tag: "Active", activatedAt: new Date() } satisfies ActiveState,
		});
	},

	/**
	 * Active → Withdrawn 상태 전이 (소프트 삭제)
	 */
	withdraw(user: User): Effect.Effect<User, DomainError> {
		if (user.state._tag === "Withdrawn") {
			return Effect.fail(
				new DomainError({
					message: "이미 탈퇴한 계정입니다.",
					statusCode: 409,
				}),
			);
		}
		return Effect.succeed({
			...user,
			state: {
				_tag: "Withdrawn",
				withdrawnAt: new Date(),
			} satisfies WithdrawnState,
		});
	},

	/**
	 * 닉네임 / 프로필 이미지 변경
	 */
	updateProfile(user: User, data: { nickname?: string; profileImageUrl?: string }): Effect.Effect<User, DomainError> {
		if (user.state._tag === "Withdrawn") {
			return Effect.fail(
				new DomainError({
					message: "탈퇴한 계정은 프로필을 수정할 수 없습니다.",
					statusCode: 422,
				}),
			);
		}
		return Effect.succeed({
			...user,
			nickname: data.nickname ?? user.nickname,
			profileImageUrl: data.profileImageUrl ?? user.profileImageUrl,
		});
	},
} as const;
