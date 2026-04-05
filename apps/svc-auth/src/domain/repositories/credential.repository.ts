import type { Effect, Option } from "effect";
import type { DbError } from "src/infrastructure/utils/database-error";
import type { Credential } from "../aggregates/credential";
import type { AccountId } from "../values/account-id";
import type { Email } from "../values/email";

export interface CredentialRepository {
	findByEmail(email: Email): Effect.Effect<Option.Option<Credential>, DbError>;
	findById(id: AccountId): Effect.Effect<Option.Option<Credential>, DbError>;
	save(credential: Credential): Effect.Effect<Credential, DbError>;
	update(credential: Credential): Effect.Effect<Credential, DbError>;
}
