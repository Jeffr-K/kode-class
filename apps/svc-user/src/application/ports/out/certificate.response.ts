import { ApiProperty } from "@nestjs/swagger";

/**
 * 수료증 Read Model (svc-course 연동 전 stub)
 */
export class CertificateResponse {
	@ApiProperty({ example: "cert-uuid-1" })
	id: string;

	@ApiProperty({ example: "course-uuid-1" })
	courseId: string;

	@ApiProperty({ example: "NestJS 완전정복" })
	courseTitle: string;

	@ApiProperty({ example: "https://cdn.kode-class.com/certs/cert-uuid-1.pdf" })
	certificateUrl: string;

	@ApiProperty({ example: "2026-03-20T00:00:00.000Z" })
	issuedAt: string;
}

export class CertificateListResponse {
	@ApiProperty({ type: [CertificateResponse] })
	items: CertificateResponse[];

	@ApiProperty({ example: 0 })
	total: number;

	constructor(items: CertificateResponse[]) {
		this.items = items;
		this.total = items.length;
	}
}
