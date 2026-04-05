import { Entity, Enum, Property } from "@mikro-orm/core";
import { BaseEntity } from "../common/base.entity";

export enum OrderStatus {
	PENDING = "PENDING",
	CONFIRMED = "CONFIRMED",
	CANCELLED = "CANCELLED",
	REFUNDED = "REFUNDED",
}

@Entity({ tableName: "orders" })
export class OrderEntity extends BaseEntity {
	@Property({ columnType: "varchar(36)" })
	userId: string;

	@Property({ columnType: "varchar(36)" })
	courseId: string;

	@Enum(() => OrderStatus)
	status: OrderStatus = OrderStatus.PENDING;

	@Property({ columnType: "decimal(10,2)" })
	totalAmount: number;
}
