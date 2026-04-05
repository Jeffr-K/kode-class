import { Injectable, type OnModuleInit } from "@nestjs/common";
import * as permify from "@permify/permify-node";
import { Effect } from "effect";
import { ForbiddenError } from "../utils/app-error";

interface PermifyClient {
	permission: {
		check: (params: {
			tenantId: string;
			metadata: { schemaVersion: string; snapToken: string; depth: number };
			entity: { type: string; id: string };
			permission: string;
			subject: { type: string; id: string };
		}) => Promise<{ can: string | number }>;
	};
}

@Injectable()
export class PermifyService implements OnModuleInit {
	private client: PermifyClient | null = null;

	onModuleInit() {
		this.client = new (
			permify as unknown as {
				grpc: { Client: new (config: { endpoint: string }) => PermifyClient };
			}
		).grpc.Client({
			endpoint: process.env.PERMIFY_ENDPOINT || "localhost:3478",
		});
	}

	check(params: { userId: string; action: string; entityType: string; entityId: string }): Effect.Effect<void, ForbiddenError> {
		return Effect.gen(this, function* () {
			const response = yield* Effect.tryPromise({
				try: () =>
					(this.client as PermifyClient).permission.check({
						tenantId: process.env.PERMIFY_TENANT_ID || "default",
						metadata: { schemaVersion: "", snapToken: "", depth: 20 },
						entity: { type: params.entityType, id: params.entityId },
						permission: params.action,
						subject: { type: "user", id: params.userId },
					}),
				catch: (error: unknown) =>
					new ForbiddenError({
						message: `ReBAC check failed: ${(error as Error)?.message || String(error)}`,
						statusCode: 500,
					}),
			});

			if (response.can !== "RESULT_ALLOWED" && response.can !== 1) {
				// Permify enum values can vary between gRPC and REST
				return yield* Effect.fail(
					new ForbiddenError({
						message: "권한이 없습니다.",
						statusCode: 403,
					}),
				);
			}
		});
	}
}
