export const COURSE_TOPICS = {
	CREATED: "course.created",
	UPDATED: "course.updated",
	ENROLLMENT_COMPLETED: "course.enrollment.completed",
} as const;

export type CourseTopic = (typeof COURSE_TOPICS)[keyof typeof COURSE_TOPICS];

export interface CourseCreatedEvent {
	courseId: string;
	title: string;
	price: number;
	category: string;
	occurredAt: string;
}

export interface CourseUpdatedEvent {
	courseId: string;
	changes: Record<string, unknown>;
	occurredAt: string;
}

export interface CourseEnrollmentCompletedEvent {
	courseId: string;
	userId: string;
	orderId: string;
	occurredAt: string;
}
