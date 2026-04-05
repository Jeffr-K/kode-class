export const ORDER_TOPICS = {
	CREATED: "order.created",
	PAID: "order.paid",
	CANCELLED: "order.cancelled",
} as const;

export type OrderTopic = (typeof ORDER_TOPICS)[keyof typeof ORDER_TOPICS];

export interface OrderCreatedEvent {
	orderId: string;
	userId: string;
	items: Array<{ courseId: string; price: number }>;
	totalAmount: number;
	occurredAt: string;
}

export interface OrderPaidEvent {
	orderId: string;
	userId: string;
	totalAmount: number;
	occurredAt: string;
}

export interface OrderCancelledEvent {
	orderId: string;
	userId: string;
	reason?: string;
	occurredAt: string;
}
