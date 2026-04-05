export interface CourseDto {
	id: string;
	title: string;
	description: string;
	price: number;
	category: string;
	thumbnailUrl?: string;
	createdAt: string;
}

export interface CreateCourseDto {
	title: string;
	description: string;
	price: number;
	category: string;
	thumbnailUrl?: string;
}

export interface UpdateCourseDto {
	title?: string;
	description?: string;
	price?: number;
	thumbnailUrl?: string;
}

export interface FindAllCoursesDto {
	category?: string;
	page?: number;
	limit?: number;
}

export interface CourseListDto {
	data: CourseDto[];
	total: number;
}
