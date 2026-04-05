import { Entity, Property } from "@mikro-orm/core";
import { BaseEntity } from "../common/base.entity";

@Entity({ tableName: "feedbacks" })
export class FeedbackEntity extends BaseEntity {
	@Property({ columnType: "varchar(36)" })
	userId: string;

	@Property({ columnType: "varchar(36)" })
	courseId: string;

	@Property({ columnType: "varchar(36)" })
	orderId: string;

	@Property({ columnType: "tinyint" })
	rating: number;

	@Property({ columnType: "text", nullable: true })
	content?: string;
}
