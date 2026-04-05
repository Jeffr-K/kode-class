import type { Effect } from "effect";
import type { QueueError } from "src/infrastructure/utils/database-error";

export interface MailPort {
	sendWelcomeMail(email: string): Effect.Effect<void, QueueError>;
}
