/**
 * CourseId — 강의 식별자 브랜디드 타입
 * svc-course의 ID와 타입 수준에서 구분하여 혼용 버그를 방지한다.
 */
export type CourseId = string & { readonly _brand: "CourseId" };

export const CourseId = {
	from(raw: string): CourseId {
		return raw as CourseId;
	},
} as const;
