export type OrderStatus = "PENDING" | "PAID" | "CANCELLED" | "REFUNDED";

export interface OrderDto {
	id: string;
	userId: string;
	status: OrderStatus;
	totalAmount: number;
	createdAt: string;
}

export interface OrderItemDto {
	courseId: string;
	price: number;
}

export interface CreateOrderDto {
	userId: string;
	items: OrderItemDto[];
}

export interface FindAllOrdersDto {
	page?: number;
	limit?: number;
}

export interface OrderListDto {
	data: OrderDto[];
	total: number;
}
