import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { Effect, pipe } from "effect";
import type { ProfileResponse } from "src/application/ports/out/profile.response";
import type { RegisterResponse } from "src/application/ports/out/register.response";
import type { UpdateProfileResponse } from "src/application/ports/out/update-profile.response";
import type { WithdrawResponse } from "src/application/ports/out/withdraw.response";
import type { UserService } from "src/application/services/user.service";
import { ApiResponse } from "src/infrastructure/utils/api-response";
import type { RegisterUserDto, UpdateProfileDto } from "./user.api.dto";
import { UserSpec } from "./user.api-spec";

@Controller({ path: "user", version: "v1" })
export class UserController {
	constructor(private readonly userService: UserService) {}

	@Post()
	@UserSpec.Register()
	async register(@Body() dto: RegisterUserDto): Promise<ApiResponse<RegisterResponse> | ApiResponse<null>> {
		return pipe(
			this.userService.register(dto.email),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data, 201),
			}),
			Effect.runPromise,
		);
	}

	@Get(":id")
	@UserSpec.GetProfile()
	async getProfile(@Param("id") id: string): Promise<ApiResponse<ProfileResponse> | ApiResponse<null>> {
		return pipe(
			this.userService.getProfile(id),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	@Patch(":id")
	@UserSpec.UpdateProfile()
	async updateProfile(@Param("id") id: string, @Body() dto: UpdateProfileDto): Promise<ApiResponse<UpdateProfileResponse> | ApiResponse<null>> {
		return pipe(
			this.userService.updateProfile(id, dto),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	@Delete(":id")
	@UserSpec.Withdraw()
	async withdraw(@Param("id") id: string): Promise<ApiResponse<WithdrawResponse> | ApiResponse<null>> {
		return pipe(
			this.userService.withdraw(id),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}
}
