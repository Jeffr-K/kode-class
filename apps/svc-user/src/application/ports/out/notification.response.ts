import { ApiProperty } from "@nestjs/swagger";
import type { Notification, NotificationType } from "src/domain/aggregates/notification";

export class NotificationResponse {
	@ApiProperty({ example: "notif-uuid-1" })
	id: string;

	@ApiProperty({
		example: "QNA_ANSWER",
		enum: ["ENROLLMENT_COMPLETE", "COURSE_UPDATE", "QNA_ANSWER", "REVIEW_REPLY", "SYSTEM", "MARKETING"],
	})
	type: NotificationType;

	@ApiProperty({ example: "질문에 답변이 달렸어요" })
	title: string;

	@ApiProperty({ example: "강사가 회원님의 질문에 답변을 남겼습니다." })
	content: string;

	@ApiProperty({ example: "/courses/course-uuid-1/qna/qna-uuid-1", nullable: true })
	link: string | null;

	@ApiProperty({ example: false })
	read: boolean;

	@ApiProperty({ example: "2026-04-05T00:00:00.000Z" })
	createdAt: string;

	constructor(n: Notification) {
		this.id = n.id;
		this.type = n.type;
		this.title = n.title;
		this.content = n.content;
		this.link = n.link;
		this.read = n.read;
		this.createdAt = n.createdAt.toISOString();
	}
}

export class NotificationListResponse {
	@ApiProperty({ type: [NotificationResponse] })
	items: NotificationResponse[];

	@ApiProperty({ example: 5 })
	total: number;

	@ApiProperty({ example: 2, description: "읽지 않은 알림 수" })
	unreadCount: number;

	constructor(notifications: Notification[]) {
		this.items = notifications.map((n) => new NotificationResponse(n));
		this.total = notifications.length;
		this.unreadCount = notifications.filter((n) => !n.read).length;
	}
}
