import { ApiProperty } from "@nestjs/swagger";
import type { WishlistItem } from "src/domain/aggregates/wishlist-item";

export class WishlistItemResponse {
	@ApiProperty({ example: "item-uuid-1" })
	id: string;

	@ApiProperty({ example: "course-uuid-1" })
	courseId: string;

	@ApiProperty({ example: "2026-04-05T00:00:00.000Z" })
	addedAt: string;

	constructor(item: WishlistItem) {
		this.id = item.id;
		this.courseId = item.courseId;
		this.addedAt = item.addedAt.toISOString();
	}
}

export class WishlistResponse {
	@ApiProperty({ type: [WishlistItemResponse] })
	items: WishlistItemResponse[];

	@ApiProperty({ example: 3 })
	total: number;

	constructor(items: WishlistItem[]) {
		this.items = items.map((i) => new WishlistItemResponse(i));
		this.total = items.length;
	}
}
