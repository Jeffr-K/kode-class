import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { TerminusModule } from "@nestjs/terminus";
import { HealthController } from "./health.controller";

@Module({
	imports: [
		TerminusModule,
		HttpModule,
		ClientsModule.register([
			{
				name: "ORDER_SERVICE",
				transport: Transport.TCP,
				options: { host: "localhost", port: 4001 },
			},
			{
				name: "FEEDBACK_SERVICE",
				transport: Transport.TCP,
				options: { host: "localhost", port: 4002 },
			},
			{
				name: "COURSE_SERVICE",
				transport: Transport.TCP,
				options: { host: "localhost", port: 4003 },
			},
		]),
	],
	controllers: [HealthController],
	providers: [],
})
export class AppModule {}
