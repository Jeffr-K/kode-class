import { applyDecorators } from "@nestjs/common";
import { ApiHeader, ApiOperation, ApiParam } from "@nestjs/swagger";
import { CertificateListResponse } from "src/application/ports/out/certificate.response";
import { EnrollmentListResponse } from "src/application/ports/out/enrollment.response";
import { HistoryListResponse } from "src/application/ports/out/history.response";
import { NotificationListResponse, NotificationResponse } from "src/application/ports/out/notification.response";
import { ProfileResponse } from "src/application/ports/out/profile.response";
import { SettingsResponse } from "src/application/ports/out/settings.response";
import { WishlistResponse } from "src/application/ports/out/wishlist.response";
import { ApiUnifiedResponse } from "src/infrastructure/utils/swagger.util";

/** /me 엔드포인트 공통 인증 헤더 */
const AuthHeader = ApiHeader({
	name: "X-User-Id",
	description: "API Gateway가 주입하는 인증된 유저 ID (개발 시 직접 입력)",
	required: true,
	example: "550e8400-e29b-41d4-a716-446655440000",
});

const notifIdParam = ApiParam({
	name: "id",
	description: "알림 ID",
	example: "notif-uuid-1",
});

export const MeSpec = {
	GetProfile: () => applyDecorators(AuthHeader, ApiOperation({ summary: "내 프로필 조회" }), ApiUnifiedResponse(ProfileResponse)),

	UpdateProfile: () =>
		applyDecorators(
			AuthHeader,
			ApiOperation({
				summary: "내 프로필 수정",
				description: "닉네임, 프로필 이미지, 소개 변경",
			}),
			ApiUnifiedResponse(ProfileResponse),
		),

	Withdraw: () =>
		applyDecorators(
			AuthHeader,
			ApiOperation({
				summary: "계정 탈퇴",
				description: "소프트 삭제 — 상태를 Withdrawn으로 변경",
			}),
			ApiUnifiedResponse(WishlistResponse),
		),

	GetEnrollments: () =>
		applyDecorators(
			AuthHeader,
			ApiOperation({
				summary: "내 수강 목록",
				description: "svc-course 연동 전 stub (빈 배열)",
			}),
			ApiUnifiedResponse(EnrollmentListResponse),
		),

	GetWishlist: () => applyDecorators(AuthHeader, ApiOperation({ summary: "찜 목록 조회" }), ApiUnifiedResponse(WishlistResponse)),

	AddWishlist: () =>
		applyDecorators(
			AuthHeader,
			ApiOperation({ summary: "강의 찜 추가" }),
			ApiParam({
				name: "courseId",
				description: "강의 ID",
				example: "course-uuid-1",
			}),
			ApiUnifiedResponse(WishlistResponse),
		),

	RemoveWishlist: () =>
		applyDecorators(
			AuthHeader,
			ApiOperation({ summary: "강의 찜 제거" }),
			ApiParam({
				name: "courseId",
				description: "강의 ID",
				example: "course-uuid-1",
			}),
			ApiUnifiedResponse(WishlistResponse),
		),

	GetHistory: () =>
		applyDecorators(
			AuthHeader,
			ApiOperation({
				summary: "최근 수강 기록",
				description: "svc-course 연동 전 stub (빈 배열)",
			}),
			ApiUnifiedResponse(HistoryListResponse),
		),

	GetCertificates: () =>
		applyDecorators(
			AuthHeader,
			ApiOperation({
				summary: "수료증 목록",
				description: "svc-course 연동 전 stub (빈 배열)",
			}),
			ApiUnifiedResponse(CertificateListResponse),
		),

	GetNotifications: () => applyDecorators(AuthHeader, ApiOperation({ summary: "알림 목록 조회" }), ApiUnifiedResponse(NotificationListResponse)),

	MarkNotificationRead: () => applyDecorators(AuthHeader, ApiOperation({ summary: "알림 읽음 처리 (단건)" }), notifIdParam, ApiUnifiedResponse(NotificationResponse)),

	MarkAllNotificationsRead: () => applyDecorators(AuthHeader, ApiOperation({ summary: "알림 전체 읽음 처리" }), ApiUnifiedResponse(NotificationListResponse)),

	GetSettings: () => applyDecorators(AuthHeader, ApiOperation({ summary: "알림/개인정보 설정 조회" }), ApiUnifiedResponse(SettingsResponse)),

	UpdateSettings: () => applyDecorators(AuthHeader, ApiOperation({ summary: "알림/개인정보 설정 변경" }), ApiUnifiedResponse(SettingsResponse)),
};
