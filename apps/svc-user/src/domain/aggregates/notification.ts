import { Effect } from "effect";
import { DomainError } from "src/infrastructure/utils/app-error";
import type { UserId } from "../values/user-id";

// ---------------------------------------------------------------------------
// Notification 유형 — 어떤 이벤트로 발생했는지
// ---------------------------------------------------------------------------
export type NotificationType =
	| "ENROLLMENT_COMPLETE" // 수강 등록 완료
	| "COURSE_UPDATE" // 수강 중인 강의 업데이트
	| "QNA_ANSWER" // 내 질문에 답변
	| "REVIEW_REPLY" // 내 리뷰에 강사 댓글
	| "SYSTEM" // 시스템 공지
	| "MARKETING"; // 마케팅 (이벤트/할인)

// ---------------------------------------------------------------------------
// Aggregate
// ---------------------------------------------------------------------------
export interface Notification {
	readonly id: string;
	readonly userId: UserId;
	readonly type: NotificationType;
	readonly title: string;
	readonly content: string;
	readonly link: string | null;
	readonly read: boolean;
	readonly createdAt: Date;
}

// ---------------------------------------------------------------------------
// Logic
// ---------------------------------------------------------------------------
export const NotificationLogic = {
	create(params: { id: string; userId: UserId; type: NotificationType; title: string; content: string; link?: string }): Effect.Effect<Notification, never> {
		return Effect.succeed({
			id: params.id,
			userId: params.userId,
			type: params.type,
			title: params.title,
			content: params.content,
			link: params.link ?? null,
			read: false,
			createdAt: new Date(),
		});
	},

	/** 단건 읽음 처리 */
	markRead(notification: Notification): Effect.Effect<Notification, DomainError> {
		if (notification.read) {
			return Effect.fail(
				new DomainError({
					message: "이미 읽은 알림입니다.",
					statusCode: 409,
				}),
			);
		}
		return Effect.succeed({ ...notification, read: true });
	},

	/** 목록 전체 읽음 처리 (순수 변환) */
	markAllRead(notifications: Notification[]): Notification[] {
		return notifications.map((n) => ({ ...n, read: true }));
	},
} as const;
