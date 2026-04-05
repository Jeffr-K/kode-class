/**
 * AccountId — 브랜디드 타입
 *
 * svc-user의 UserId와 동일한 UUID를 공유한다.
 * 타입 수준에서 다른 도메인 ID와 혼용을 방지.
 */
export type AccountId = string & { readonly _brand: "AccountId" };

export const AccountId = {
	from(raw: string): AccountId {
		return raw as AccountId;
	},
} as const;
