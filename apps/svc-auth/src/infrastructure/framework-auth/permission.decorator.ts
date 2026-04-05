import { applyDecorators, type CanActivate, type ExecutionContext, ForbiddenException, Injectable, SetMetadata, UseGuards } from "@nestjs/common";
import type { Reflector } from "@nestjs/core";
import { Effect, pipe } from "effect";
import type { PermifyService } from "../framework-permify/permify.service";

export interface PermissionMetadata {
	action: string;
	entityType?: string;
	idField?: string; // body나 params에서 ID를 가져올 필드명
}

export const PERMISSION_KEY = "permission";

/**
 * ReBAC 권한 체크를 수행하는 데코레이터
 * @param metadata 권한 정보 (액션, 엔티티 타입 등) — 생략 시 기본 'access' 체크
 */
export const Permission = (metadata: Partial<PermissionMetadata> = {}) => {
	const finalMetadata: PermissionMetadata = {
		action: "access",
		entityType: "account",
		idField: "accountId",
		...metadata,
	};
	return applyDecorators(SetMetadata(PERMISSION_KEY, finalMetadata), UseGuards(PermissionGuard));
};

@Injectable()
export class PermissionGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly permify: PermifyService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const metadata = this.reflector.get<PermissionMetadata>(PERMISSION_KEY, context.getHandler());

		if (!metadata) return true;

		const request = context.switchToHttp().getRequest();
		const user = request.user;
		if (!user) return false;

		const { action, entityType = "account", idField = "accountId" } = metadata;

		// ID 추출 (body -> params -> user.sub 순서로 확인)
		const entityId = request.body?.[idField] || request.params?.[idField] || user.sub;

		const checkEffect = this.permify.check({
			userId: user.sub,
			action,
			entityType,
			entityId,
		});

		return pipe(
			checkEffect,
			Effect.match({
				onFailure: (err) => {
					throw new ForbiddenException(err.message);
				},
				onSuccess: () => true,
			}),
			Effect.runPromise,
		);
	}
}
