import { ApiProperty } from "@nestjs/swagger";

/**
 * 최근 수강 기록 Read Model (svc-course 연동 전 stub)
 */
export class HistoryItemResponse {
	@ApiProperty({ example: "course-uuid-1" })
	courseId: string;

	@ApiProperty({ example: "NestJS 완전정복" })
	courseTitle: string;

	@ApiProperty({ example: "lecture-uuid-5" })
	lastLectureId: string;

	@ApiProperty({ example: "섹션 3 - 의존성 주입" })
	lastLectureTitle: string;

	@ApiProperty({ example: "2026-04-05T10:30:00.000Z" })
	lastWatchedAt: string;

	@ApiProperty({ example: 42 })
	progressPercent: number;
}

export class HistoryListResponse {
	@ApiProperty({ type: [HistoryItemResponse] })
	items: HistoryItemResponse[];

	@ApiProperty({ example: 0 })
	total: number;

	constructor(items: HistoryItemResponse[]) {
		this.items = items;
		this.total = items.length;
	}
}
