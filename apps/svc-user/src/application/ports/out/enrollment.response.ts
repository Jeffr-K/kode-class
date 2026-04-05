import { ApiProperty } from "@nestjs/swagger";

/**
 * 수강 목록 Read Model
 *
 * 실제 데이터는 svc-course가 소유. 두 가지 방법으로 채울 수 있다:
 *   1. svc-course HTTP/gRPC 호출 (동기)
 *   2. 도메인 이벤트(ENROLLMENT_CREATED) 수신 → 로컬 read model 동기화 (비동기/CQRS)
 *
 * 현재: InMemory 빈 배열 반환 (svc-course 연동 전 stub)
 */
export class EnrollmentResponse {
	@ApiProperty({ example: "course-uuid-1" })
	courseId: string;

	@ApiProperty({ example: "NestJS 완전정복" })
	courseTitle: string;

	@ApiProperty({ example: "https://cdn.kode-class.com/thumbnail.jpg", nullable: true })
	thumbnailUrl: string | null;

	@ApiProperty({ example: "2026-04-01T00:00:00.000Z" })
	enrolledAt: string;

	@ApiProperty({ example: 42, description: "진도율 (%)" })
	progressPercent: number;

	@ApiProperty({ example: null, nullable: true })
	completedAt: string | null;
}

export class EnrollmentListResponse {
	@ApiProperty({ type: [EnrollmentResponse] })
	items: EnrollmentResponse[];

	@ApiProperty({ example: 0 })
	total: number;

	constructor(items: EnrollmentResponse[]) {
		this.items = items;
		this.total = items.length;
	}
}
