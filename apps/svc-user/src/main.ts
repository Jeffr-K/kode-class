import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	app.enableVersioning();

	const config = new DocumentBuilder().setTitle("kode-class — svc-user").setDescription("User CRUD API (Functional DDD + Effect-TS)").setVersion("1.0").build();
	const document = SwaggerModule.createDocument(app, config);
	SwaggerModule.setup("api", app, document);

	await app.listen(3001);
}
bootstrap();
