import { Data } from "effect";

/**
 * 도메인 유효성 검증 실패 (422 Unprocessable Entity)
 * e.g. 잘못된 이메일 형식, 상태 전이 불가
 */
export class DomainError extends Data.TaggedClass("DomainError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}

/**
 * 리소스 충돌 (409 Conflict)
 * e.g. 이메일 중복 가입 시도
 */
export class ConflictError extends Data.TaggedClass("ConflictError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}

/**
 * 리소스 없음 (404 Not Found)
 * e.g. 존재하지 않는 유저 ID 조회
 */
export class NotFoundError extends Data.TaggedClass("NotFoundError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}
