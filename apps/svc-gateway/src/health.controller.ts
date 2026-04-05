import { Controller, Get } from "@nestjs/common";
import {
	HealthCheck,
	type HealthCheckService,
	type HttpHealthIndicator,
	type MemoryHealthIndicator,
} from "@nestjs/terminus";

@Controller("health")
export class HealthController {
	constructor(
		private readonly health: HealthCheckService,
		private readonly http: HttpHealthIndicator,
		private readonly memory: MemoryHealthIndicator,
	) {}

	@Get()
	@HealthCheck()
	check() {
		return this.health.check([
			() => this.memory.checkHeap("memory_heap", 200 * 1024 * 1024),
			() => this.http.pingCheck("svc-order", "http://localhost:3001/health"),
			() => this.http.pingCheck("svc-feedback", "http://localhost:3002/health"),
			() => this.http.pingCheck("svc-course", "http://localhost:3003/health"),
		]);
	}
}
