import { Effect } from "effect";
import { DomainError } from "src/infrastructure/utils/app-error";
import type { AccountId } from "../values/account-id";
import type { Email } from "../values/email";

// ---------------------------------------------------------------------------
// Role — 계정 권한 레벨
// ---------------------------------------------------------------------------
export type Role = "USER" | "INSTRUCTOR" | "ADMIN";

// ---------------------------------------------------------------------------
// AccountStatus — 계정 상태
// ---------------------------------------------------------------------------
export type AccountStatus = "ACTIVE" | "SUSPENDED" | "WITHDRAWN";

// ---------------------------------------------------------------------------
// Credential — 인증 자격증명만 관리 (프로필은 svc-user 담당)
// ---------------------------------------------------------------------------
export interface Credential {
	readonly id: AccountId;
	readonly email: Email;
	readonly passwordHash: string;
	readonly role: Role;
	readonly isEmailVerified: boolean;
	readonly status: AccountStatus;
	readonly createdAt: Date;
}

// ---------------------------------------------------------------------------
// CredentialLogic — 순수 함수 모음
// ---------------------------------------------------------------------------
export const CredentialLogic = {
	create(params: { id: AccountId; email: Email; passwordHash: string }): Credential {
		return {
			id: params.id,
			email: params.email,
			passwordHash: params.passwordHash,
			role: "USER",
			isEmailVerified: false,
			status: "ACTIVE",
			createdAt: new Date(),
		};
	},

	verifyEmail(credential: Credential): Effect.Effect<Credential, DomainError> {
		if (credential.isEmailVerified) {
			return Effect.fail(
				new DomainError({
					message: "이미 이메일 인증이 완료된 계정입니다.",
					statusCode: 422,
				}),
			);
		}
		return Effect.succeed({ ...credential, isEmailVerified: true });
	},

	changePassword(credential: Credential, newPasswordHash: string): Effect.Effect<Credential, DomainError> {
		if (credential.status === "WITHDRAWN") {
			return Effect.fail(
				new DomainError({
					message: "탈퇴한 계정은 비밀번호를 변경할 수 없습니다.",
					statusCode: 422,
				}),
			);
		}
		return Effect.succeed({ ...credential, passwordHash: newPasswordHash });
	},

	withdraw(credential: Credential): Effect.Effect<Credential, DomainError> {
		if (credential.status === "WITHDRAWN") {
			return Effect.fail(
				new DomainError({
					message: "이미 탈퇴한 계정입니다.",
					statusCode: 409,
				}),
			);
		}
		return Effect.succeed({ ...credential, status: "WITHDRAWN" });
	},

	assertActive(credential: Credential): Effect.Effect<Credential, DomainError> {
		if (credential.status !== "ACTIVE") {
			return Effect.fail(
				new DomainError({
					message: "비활성 계정입니다.",
					statusCode: 403,
				}),
			);
		}
		return Effect.succeed(credential);
	},
} as const;
