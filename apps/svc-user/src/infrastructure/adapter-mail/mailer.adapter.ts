import { Injectable } from "@nestjs/common";
import { Effect } from "effect";
import type { MailPort } from "src/application/ports/out/mailer.port";
import type { QueueError } from "src/infrastructure/utils/database-error";

/**
 * BullMQ 기반 메일 어댑터 (실제 Redis 연동)
 *
 * Redis/BullMQ 인프라가 갖춰지면 AppModule에서 이 구현체로 교체.
 * @InjectQueue 는 BullMQModule 등록 후 사용 가능.
 */
@Injectable()
export class BullMQMailAdapter implements MailPort {
	// constructor(@InjectQueue("mail-queue") private readonly mailQueue: Queue) {}

	sendWelcomeMail(email: string): Effect.Effect<void, QueueError> {
		// TODO: BullMQ 연동 시 아래 주석 해제
		// return Effect.tryPromise({ ... }).pipe(...)
		console.log(`[BullMQMailAdapter] 웰컴 메일 큐 등록 → ${email}`);
		return Effect.void;
	}
}

/**
 * 개발/테스트용 Stub 메일 어댑터
 *
 * 실제 메일 발송 없이 항상 성공.
 * AppModule의 MAIL_PORT provider를 이 클래스로 바인딩하여 사용.
 */
@Injectable()
export class StubMailAdapter implements MailPort {
	sendWelcomeMail(email: string): Effect.Effect<void, QueueError> {
		console.log(`[StubMailAdapter] 웰컴 메일 발송(stub) → ${email}`);
		return Effect.void;
	}
}

/**
 * Effect retry + timeout 이 포함된 BullMQ 어댑터 (완전 구현 참고용)
 *
 * 실제 Queue 주입 시 아래 구현을 사용:
 *
 * sendWelcomeMail(email: string): Effect.Effect<void, QueueError> {
 *   return Effect.tryPromise({
 *     try: () => this.mailQueue.add("send-welcome", { email }),
 *     catch: (e) => new QueueError({ message: `ADD_JOB_FAILED: ${e}`, statusCode: 503 }),
 *   }).pipe(
 *     Effect.timeout("3 seconds"),
 *     Effect.catchTag("TimeoutException", () =>
 *       Effect.fail(new QueueError({ message: "MAIL_QUEUE_TIMEOUT", statusCode: 408 })),
 *     ),
 *     Effect.retry(
 *       Schedule.exponential("100 millis").pipe(Schedule.compose(Schedule.recurs(2))),
 *     ),
 *     Effect.asVoid,
 *   );
 * }
 */
