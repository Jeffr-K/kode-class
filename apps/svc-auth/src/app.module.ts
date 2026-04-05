import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DatabaseModule } from "@pkg-database/dsl";
import { AuthService } from "./application/services/auth.service";
import { PasswordService } from "./application/services/password.service";
import { AuthController } from "./infrastructure/adapters-api/in/auth.controller";
import { MikroOrmCredentialRepositoryAdapter } from "./infrastructure/adapters-api/out/mikro-orm-credential.repository.adapter";
import { RedisTokenRepositoryAdapter } from "./infrastructure/adapters-api/out/redis-token.repository.adapter";
import { MailerAdapter } from "./infrastructure/adapters-mail/mailer.adapter";
import { JwtAdapter } from "./infrastructure/framework-auth/jwt.adapter";
import { PermifyService } from "./infrastructure/framework-permify/permify.service";
import { CREDENTIAL_REPOSITORY, JWT_PORT, MAIL_PORT, TOKEN_REPOSITORY } from "./infrastructure/tokens";

@Module({
	imports: [ConfigModule.forRoot({ isGlobal: true }), DatabaseModule],
	controllers: [AuthController],
	providers: [
		AuthService,
		PasswordService,
		PermifyService,
		{
			provide: CREDENTIAL_REPOSITORY,
			useClass: MikroOrmCredentialRepositoryAdapter,
		},
		{
			provide: TOKEN_REPOSITORY,
			useClass: RedisTokenRepositoryAdapter,
		},
		{
			provide: MAIL_PORT,
			useClass: MailerAdapter,
		},
		{
			provide: JWT_PORT,
			useClass: JwtAdapter,
		},
	],
})
export class AppModule {}
