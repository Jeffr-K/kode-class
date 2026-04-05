import { Entity, Enum, Property } from "@mikro-orm/core";
import { BaseEntity } from "../common/base.entity";

export enum CourseStatus {
	DRAFT = "DRAFT",
	PUBLISHED = "PUBLISHED",
	ARCHIVED = "ARCHIVED",
}

export enum CourseLevel {
	BEGINNER = "BEGINNER",
	INTERMEDIATE = "INTERMEDIATE",
	ADVANCED = "ADVANCED",
}

@Entity({ tableName: "courses" })
export class CourseEntity extends BaseEntity {
	@Property({ columnType: "varchar(36)" })
	instructorId: string;

	@Property({ columnType: "varchar(255)" })
	title: string;

	@Property({ columnType: "text", nullable: true })
	description?: string;

	@Property({ columnType: "decimal(10,2)" })
	price: number;

	@Enum(() => CourseLevel)
	level: CourseLevel;

	@Enum(() => CourseStatus)
	status: CourseStatus = CourseStatus.DRAFT;
}
