import { Data } from "effect";

export class DomainError extends Data.TaggedClass("DomainError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}

export class ConflictError extends Data.TaggedClass("ConflictError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}

export class NotFoundError extends Data.TaggedClass("NotFoundError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}

export class UnauthorizedError extends Data.TaggedClass("UnauthorizedError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}

export class ForbiddenError extends Data.TaggedClass("ForbiddenError")<{
	readonly message: string;
	readonly statusCode: number;
}> {}
