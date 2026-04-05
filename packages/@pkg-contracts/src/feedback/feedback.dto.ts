export interface FeedbackDto {
	id: string;
	userId: string;
	courseId: string;
	rating: number;
	comment: string;
	createdAt: string;
}

export interface CreateFeedbackDto {
	userId: string;
	courseId: string;
	rating: number;
	comment: string;
}

export interface FindAllFeedbacksDto {
	courseId?: string;
	page?: number;
	limit?: number;
}

export interface FeedbackListDto {
	data: FeedbackDto[];
	total: number;
}
