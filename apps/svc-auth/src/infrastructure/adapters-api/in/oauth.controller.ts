import { Controller } from "@nestjs/common";

@Controller({ path: "oauth", version: "v1" })
export class OauthController {
	async googleLogin() {}
	async kakaoLogin() {}
	async naverLogin() {}
}
