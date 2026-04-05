import { MySqlDriver } from "@mikro-orm/mysql";
import { CourseEntity } from "./src/entities/course.entity";
import { FeedbackEntity } from "./src/entities/feedback.entity";
import { OrderEntity } from "./src/entities/order.entity";

export default {
	driver: MySqlDriver,
	host: process.env.DB_HOST ?? "localhost",
	port: Number(process.env.DB_PORT) || 3306,
	dbName: process.env.DB_NAME ?? "kode_class",
	user: process.env.DB_USER ?? "kode",
	password: process.env.DB_PASSWORD ?? "kode1234",
	entities: [CourseEntity, OrderEntity, FeedbackEntity],
	migrations: {
		path: "./migrations",
		glob: "!(*.d).{js,ts}",
	},
	debug: process.env.NODE_ENV !== "production",
};
