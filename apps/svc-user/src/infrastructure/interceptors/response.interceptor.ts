import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor } from "@nestjs/common";
import type { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
	intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
		const response = context.switchToHttp().getResponse();

		return next.handle().pipe(
			map((data: unknown) => {
				if (data && typeof data === "object" && "statusCode" in data && typeof (data as { statusCode: unknown }).statusCode === "number") {
					const status = (data as { statusCode: number }).statusCode;
					response.status(status);
				}

				return data;
			}),
		);
	}
}
