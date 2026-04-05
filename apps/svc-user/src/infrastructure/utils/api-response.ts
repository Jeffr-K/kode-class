import { ApiProperty } from "@nestjs/swagger";

export class ApiResponse<T> {
	@ApiProperty({ description: "성공 여부" })
	success: boolean;

	@ApiProperty({ description: "응답 데이터", nullable: true })
	data: T | null;

	@ApiProperty({ description: "에러 메시지", nullable: true })
	error: string | null;

	@ApiProperty({ description: "HTTP 상태 코드" })
	statusCode: number;

	constructor(success: boolean, data: T | null, error: string | null, statusCode: number) {
		this.success = success;
		this.data = data;
		this.error = error;
		this.statusCode = statusCode;
	}

	static success<T>(data: T, statusCode = 200): ApiResponse<T> {
		return new ApiResponse(true, data, null, statusCode);
	}

	static error(message: string, statusCode = 400): ApiResponse<null> {
		return new ApiResponse(false, null, message, statusCode);
	}
}
