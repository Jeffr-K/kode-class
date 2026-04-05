import { Module } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { NotificationService } from "./application/services/notification.service";
import { UserService } from "./application/services/user.service";
import { UserSettingsService } from "./application/services/user-settings.service";
import { WishlistService } from "./application/services/wishlist.service";
import { StubMailAdapter } from "./infrastructure/adapter-mail/mailer.adapter";
import { MeController } from "./infrastructure/adapters-api/in/me.controller";
import { UserController } from "./infrastructure/adapters-api/in/user.controller";
import { InMemoryNotificationRepositoryAdapter } from "./infrastructure/adapters-api/out/notification.repository.adapter";
import { InMemoryUserRepositoryAdapter } from "./infrastructure/adapters-api/out/user.repository.adapter";
import { InMemoryUserSettingsRepositoryAdapter } from "./infrastructure/adapters-api/out/user-settings.repository.adapter";
import { InMemoryWishlistRepositoryAdapter } from "./infrastructure/adapters-api/out/wishlist.repository.adapter";
import { ResponseInterceptor } from "./infrastructure/interceptors/response.interceptor";
import { MAIL_PORT, NOTIFICATION_REPOSITORY, USER_REPOSITORY, USER_SETTINGS_REPOSITORY, WISHLIST_REPOSITORY } from "./infrastructure/tokens";

@Module({
	// MeController를 먼저 등록 → /user/me 가 /user/:id 보다 우선 매칭
	controllers: [MeController, UserController],
	providers: [
		// Services
		UserService,
		WishlistService,
		NotificationService,
		UserSettingsService,

		// 포트 → 어댑터 바인딩 (인프라 교체 시 여기만 수정)
		{ provide: USER_REPOSITORY, useClass: InMemoryUserRepositoryAdapter },
		{ provide: MAIL_PORT, useClass: StubMailAdapter },
		{
			provide: WISHLIST_REPOSITORY,
			useClass: InMemoryWishlistRepositoryAdapter,
		},
		{
			provide: NOTIFICATION_REPOSITORY,
			useClass: InMemoryNotificationRepositoryAdapter,
		},
		{
			provide: USER_SETTINGS_REPOSITORY,
			useClass: InMemoryUserSettingsRepositoryAdapter,
		},

		{ provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
	],
})
export class AppModule {}
