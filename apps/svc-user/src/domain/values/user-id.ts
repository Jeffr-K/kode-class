/**
 * UserId Value Object — 브랜디드 타입 (검증 없는 식별자)
 *
 * 검증 로직은 없지만 브랜딩을 통해 아래 실수를 컴파일 타임에 차단한다:
 *
 *   function getUser(id: UserId) { ... }
 *   const courseId: CourseId = ...
 *   getUser(courseId)  // ← 컴파일 에러 — UUID 형태여도 타입이 다름
 *
 * 이 패턴은 마이크로서비스 간 ID 혼용 버그를 사전에 방지한다.
 */
export type UserId = string & { readonly _brand: "UserId" };

export const UserId = {
	/** crypto.randomUUID() 결과 등 새로운 ID 생성 시 */
	from(raw: string): UserId {
		return raw as UserId;
	},
} as const;
