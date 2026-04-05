import { MikroOrmModule } from "@mikro-orm/nestjs";
import { type DynamicModule, Module } from "@nestjs/common";
import type { DatabaseModuleOptions } from "./database.types";
import { CourseEntity } from "./entities/course.entity";
import { FeedbackEntity } from "./entities/feedback.entity";
import { OrderEntity } from "./entities/order.entity";

export const DB_ENTITIES = [CourseEntity, OrderEntity, FeedbackEntity];

@Module({})
// biome-ignore lint/complexity/noStaticOnlyClass: NestJS requires class for @Module() decorator
export class DatabaseModule {
	static forRoot(options: DatabaseModuleOptions): DynamicModule {
		return {
			module: DatabaseModule,
			imports: [
				MikroOrmModule.forRoot({
					driver: options.driver,
					host: options.host ?? "localhost",
					port: options.port ?? 3306,
					dbName: options.dbName,
					user: options.user ?? "kode",
					password: options.password,
					entities: DB_ENTITIES,
					migrations: {
						path: options.migrationsPath ?? "./migrations",
						glob: "!(*.d).{js,ts}",
					},
					debug: options.debug ?? false,
					allowGlobalContext: options.allowGlobalContext ?? false,
				}),
			],
			global: true,
		};
	}

	static forFeature(entities: Parameters<typeof MikroOrmModule.forFeature>[0]) {
		return MikroOrmModule.forFeature(entities);
	}
}
