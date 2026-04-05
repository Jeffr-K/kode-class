import { Body, Controller, Delete, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { Effect, pipe } from "effect";
import type { Passport } from "../../../application/ports/out/jwt.port";
import type { AuthService } from "../../../application/services/auth.service";
import type { PasswordService } from "../../../application/services/password.service";
import { Authenticated } from "../../framework-auth/auth.decorator";
import { AuthGuard } from "../../framework-auth/auth.guard";
import { Permission } from "../../framework-auth/permission.decorator";
import { ApiResponse } from "../../utils/api-response";
import type { ChangePasswordDto, LoginDto, PasswordResetDto, VerifyEmailDto } from "./auth.api.dto";
import { AuthSpec } from "./auth.api-spec";

@Controller({ path: "auth", version: "v1" })
export class AuthController {
	constructor(
		private readonly authService: AuthService,
		private readonly passwordService: PasswordService,
	) {}

	@Post("login")
	@AuthSpec.Login()
	async login(@Body() req: LoginDto) {
		return pipe(
			this.authService.login(req),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data, 201),
			}),
			Effect.runPromise,
		);
	}

	@Delete("logout")
	@Permission()
	@UseGuards(AuthGuard)
	@AuthSpec.Logout()
	async logout(@Authenticated() passport: Passport) {
		return pipe(
			this.authService.logout(passport.sub),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data, 200),
			}),
			Effect.runPromise,
		);
	}

	@Post("refresh")
	@AuthSpec.reIssueAccessToken()
	async reIssueAccessToken(@Body("refreshToken") token: string) {
		return pipe(
			this.authService.refresh(token),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data, 201),
			}),
			Effect.runPromise,
		);
	}

	@Post("password-reset/request")
	@AuthSpec.passwordReset()
	async passwordReset(@Body() req: PasswordResetDto) {
		return pipe(
			this.passwordService.requestReset(req.email),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data, 201),
			}),
			Effect.runPromise,
		);
	}

	@Patch("password-reset/confirm")
	@AuthSpec.changePassword()
	@Permission({
		action: "change_password",
		entityType: "account",
		idField: "accountId",
	})
	@UseGuards(AuthGuard)
	async changePassword(@Authenticated() passport: Passport, @Body() params: ChangePasswordDto) {
		return pipe(
			this.passwordService.changePassword(passport, params),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data, 200),
			}),
			Effect.runPromise,
		);
	}

	@Post("verify-email/code")
	@AuthSpec.verifyEmailAuthCode()
	async verifyEmailAuthCode(@Body() _req: VerifyEmailDto) {
		// Implementation placeholder logic to match original intent
		return ApiResponse.success({ message: "Verified" });
	}

	@Post("verify-email/confirm")
	@AuthSpec.verifyEmail()
	async verifyEmail(@Body("token") _token: string) {
		// Implementation placeholder logic to match original intent
		return ApiResponse.success({ message: "Email verified" });
	}

	@Get("me")
	@AuthSpec.verifyMyToken()
	@UseGuards(AuthGuard)
	async verifyMyToken(@Authenticated() passport: Passport) {
		return pipe(
			this.authService.getMe(passport.sub),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data, 200),
			}),
			Effect.runPromise,
		);
	}
}
