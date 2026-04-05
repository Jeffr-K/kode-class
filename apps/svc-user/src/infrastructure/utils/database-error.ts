import { Data } from "effect";

// Data.TaggedClass를 쓰면 에러 타입 판별(_tag)이 자동으로 됩니다.
export class DbError extends Data.TaggedClass("DbError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}

export class QueueError extends Data.TaggedClass("QueueError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}
