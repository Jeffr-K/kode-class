import { applyDecorators, type Type } from "@nestjs/common";
import { ApiCreatedResponse, ApiExtraModels, getSchemaPath, ApiResponse as SwaggerResponse } from "@nestjs/swagger";
import { ApiResponse } from "./api-response";

// biome-ignore lint/suspicious/noExplicitAny: NestJS Type<T> 제네릭이 any를 요구함
export const ApiUnifiedResponse = <T extends Type<any>>(dataModel: T) =>
	applyDecorators(
		ApiExtraModels(ApiResponse, dataModel),
		// 성공/실패(400) 통합 응답 정의
		ApiCreatedResponse({
			schema: {
				oneOf: [
					{
						title: "Success",
						allOf: [
							{ $ref: getSchemaPath(ApiResponse) },
							{
								properties: {
									data: { $ref: getSchemaPath(dataModel) },
									success: { example: true },
								},
							},
						],
					},
					{
						title: "Error",
						allOf: [
							{ $ref: getSchemaPath(ApiResponse) },
							{
								properties: {
									data: { example: null },
									success: { example: false },
								},
							},
						],
					},
				],
			},
		}),

		// 모든 API에 공통으로 적용될 인프라 에러 정의
		SwaggerResponse({
			status: 429,
			description: "Too Many Requests (Rate Limit)",
			type: ApiResponse,
		}),
		SwaggerResponse({
			status: 500,
			description: "Internal Server Error",
			type: ApiResponse,
		}),
	);
