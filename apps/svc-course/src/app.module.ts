import { MySqlDriver } from "@mikro-orm/mysql";
import { Module } from "@nestjs/common";
import { TerminusModule } from "@nestjs/terminus";
import { DatabaseModule } from "@pkg-database/dsl";
import { HealthController } from "./infrastructure/http/health.controller";

@Module({
	imports: [
		TerminusModule,
		DatabaseModule.forRoot({
			driver: MySqlDriver,
			host: process.env.DB_HOST ?? "localhost",
			port: Number(process.env.DB_PORT) || 3307,
			dbName: process.env.DB_NAME ?? "kode_class",
			password: process.env.DB_PASSWORD ?? "kode1234",
		}),
	],
	controllers: [HealthController],
	providers: [],
})
export class AppModule {}
