import { Effect } from "effect";
import { DomainError } from "src/infrastructure/utils/app-error";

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

	unsafeFrom(raw: string): Email {
		return raw as Email;
	},
} as const;
