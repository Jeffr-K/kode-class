import { Data } from "effect";

export class DbError extends Data.TaggedClass("DbError")<{
	readonly message: string;
	readonly statusCode: number;
	readonly cause?: unknown;
}> {}
