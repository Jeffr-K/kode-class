import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { Effect, pipe } from "effect";
import { CertificateListResponse } from "src/application/ports/out/certificate.response";
import { EnrollmentListResponse } from "src/application/ports/out/enrollment.response";
import { HistoryListResponse } from "src/application/ports/out/history.response";
import type { NotificationService } from "src/application/services/notification.service";
import type { UserService } from "src/application/services/user.service";
import type { UserSettingsService } from "src/application/services/user-settings.service";
import type { WishlistService } from "src/application/services/wishlist.service";
import { CurrentUser } from "src/infrastructure/decorators/current-user.decorator";
import { ApiResponse } from "src/infrastructure/utils/api-response";
import type { UpdateSettingsDto } from "./me.api.dto";
import { MeSpec } from "./me.api-spec";
import type { UpdateProfileDto } from "./user.api.dto";

@Controller({ path: "user/me", version: "v1" })
export class MeController {
	constructor(
		private readonly userService: UserService,
		private readonly wishlistService: WishlistService,
		private readonly notificationService: NotificationService,
		private readonly userSettingsService: UserSettingsService,
	) {}

	// GET /v1/user/me
	@Get()
	@MeSpec.GetProfile()
	async getMyProfile(@CurrentUser() userId: string) {
		return pipe(
			this.userService.getProfile(userId),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	// PATCH /v1/user/me
	@Patch()
	@MeSpec.UpdateProfile()
	async updateMyProfile(@CurrentUser() userId: string, @Body() dto: UpdateProfileDto) {
		return pipe(
			this.userService.updateProfile(userId, dto),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	// DELETE /v1/user/me
	@Delete()
	@MeSpec.Withdraw()
	async withdraw(@CurrentUser() userId: string) {
		return pipe(
			this.userService.withdraw(userId),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	// GET /v1/user/me/enrollments
	@Get("enrollments")
	@MeSpec.GetEnrollments()
	getEnrollments(@CurrentUser() _userId: string) {
		// svc-course 연동 전: stub 반환
		return ApiResponse.success(new EnrollmentListResponse([]));
	}

	// GET /v1/user/me/wishlist
	@Get("wishlist")
	@MeSpec.GetWishlist()
	async getWishlist(@CurrentUser() userId: string) {
		return pipe(
			this.wishlistService.getWishlist(userId),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	// POST /v1/user/me/wishlist/:courseId
	@Post("wishlist/:courseId")
	@MeSpec.AddWishlist()
	async addWishlist(@CurrentUser() userId: string, @Param("courseId") courseId: string) {
		return pipe(
			this.wishlistService.addToWishlist(userId, courseId),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data, 201),
			}),
			Effect.runPromise,
		);
	}

	// DELETE /v1/user/me/wishlist/:courseId
	@Delete("wishlist/:courseId")
	@MeSpec.RemoveWishlist()
	async removeWishlist(@CurrentUser() userId: string, @Param("courseId") courseId: string) {
		return pipe(
			this.wishlistService.removeFromWishlist(userId, courseId),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: () => ApiResponse.success(null),
			}),
			Effect.runPromise,
		);
	}

	// GET /v1/user/me/history
	@Get("history")
	@MeSpec.GetHistory()
	getHistory(@CurrentUser() _userId: string) {
		// svc-course 연동 전: stub 반환
		return ApiResponse.success(new HistoryListResponse([]));
	}

	// GET /v1/user/me/certificates
	@Get("certificates")
	@MeSpec.GetCertificates()
	getCertificates(@CurrentUser() _userId: string) {
		// svc-course 연동 전: stub 반환
		return ApiResponse.success(new CertificateListResponse([]));
	}

	// GET /v1/user/me/notifications
	@Get("notifications")
	@MeSpec.GetNotifications()
	async getNotifications(@CurrentUser() userId: string) {
		return pipe(
			this.notificationService.getNotifications(userId),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	// PATCH /v1/user/me/notifications/:id/read
	@Patch("notifications/:id/read")
	@MeSpec.MarkNotificationRead()
	async markNotificationRead(@CurrentUser() userId: string, @Param("id") notificationId: string) {
		return pipe(
			this.notificationService.markAsRead(userId, notificationId),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	// PATCH /v1/user/me/notifications/read-all
	@Patch("notifications/read-all")
	@MeSpec.MarkAllNotificationsRead()
	async markAllNotificationsRead(@CurrentUser() userId: string) {
		return pipe(
			this.notificationService.markAllAsRead(userId).pipe(Effect.flatMap(() => this.notificationService.getNotifications(userId))),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	// GET /v1/user/me/settings
	@Get("settings")
	@MeSpec.GetSettings()
	async getSettings(@CurrentUser() userId: string) {
		return pipe(
			this.userSettingsService.getSettings(userId),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}

	// PATCH /v1/user/me/settings
	@Patch("settings")
	@MeSpec.UpdateSettings()
	async updateSettings(@CurrentUser() userId: string, @Body() dto: UpdateSettingsDto) {
		return pipe(
			this.userSettingsService.updateSettings(userId, dto),
			Effect.match({
				onFailure: (err) => ApiResponse.error(err.message, err.statusCode),
				onSuccess: (data) => ApiResponse.success(data),
			}),
			Effect.runPromise,
		);
	}
}
