import { Effect } from "effect";
import { DomainError } from "src/infrastructure/utils/app-error";

/**
 * Email Value Object — 브랜디드 타입
 *
 * - `Email` 타입은 반드시 `Email.parse()` 를 통해서만 생성된다.
 * - 한번 `Email` 타입이 되면 재검증 없이 어디서든 신뢰할 수 있다.
 * - `User.email: Email` → mailPort.sendWelcomeMail(user.email) 에서 타입이 유효성을 보장.
 *
 * Branding 패턴:
 *   `string & { readonly _brand: "Email" }` 은 런타임 오버헤드가 없다.
 *   `Email` 이 필요한 곳에 일반 `string` 을 넘기면 컴파일 에러.
 */
export type Email = string & { readonly _brand: "Email" };

export const Email = {
	parse(raw: string): Effect.Effect<Email, DomainError> {
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(raw.trim())) {
			return Effect.fail(
				new DomainError({
					message: `유효하지 않은 이메일 형식입니다: ${raw}`,
					statusCode: 422,
				}),
			);
		}
		return Effect.succeed(raw.trim().toLowerCase() as Email);
	},

	/** 이미 검증된 값을 신뢰할 때만 사용 (DB에서 읽어온 값 등) */
	unsafeFrom(raw: string): Email {
		return raw as Email;
	},
} as const;
