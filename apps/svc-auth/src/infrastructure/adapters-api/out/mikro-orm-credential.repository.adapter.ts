import type { EntityManager } from "@mikro-orm/mysql";
import { Injectable } from "@nestjs/common";
import { CredentialEntity } from "@pkg-database/dsl";
import { Effect, Option } from "effect";
import type { Credential } from "../../../domain/aggregates/credential";
import type { CredentialRepository } from "../../../domain/repositories/credential.repository";
import type { AccountId } from "../../../domain/values/account-id";
import type { Email } from "../../../domain/values/email";
import { DbError } from "../../utils/database-error";
import { toCredentialDomain } from "../mappers/credential.mapper";

@Injectable()
export class MikroOrmCredentialRepositoryAdapter implements CredentialRepository {
	constructor(private readonly em: EntityManager) {}

	findByEmail(email: Email): Effect.Effect<Option.Option<Credential>, DbError> {
		return Effect.gen(this, function* () {
			const entity = yield* Effect.tryPromise({
				try: () => this.em.findOne(CredentialEntity, { email: email.toString() }),
				catch: (e: unknown) => new DbError({ message: "DB query failed", statusCode: 500, cause: e }),
			});
			return entity ? Option.some(toCredentialDomain(entity)) : Option.none();
		});
	}

	findById(id: AccountId): Effect.Effect<Option.Option<Credential>, DbError> {
		return Effect.gen(this, function* () {
			const entity = yield* Effect.tryPromise({
				try: () => this.em.findOne(CredentialEntity, { id: id.toString() }),
				catch: (e: unknown) => new DbError({ message: "DB query failed", statusCode: 500, cause: e }),
			});
			return entity ? Option.some(toCredentialDomain(entity)) : Option.none();
		});
	}

	save(credential: Credential): Effect.Effect<Credential, DbError> {
		return Effect.gen(this, function* () {
			const entity = this.em.create(CredentialEntity, {
				id: credential.id.toString(),
				email: credential.email.toString(),
				passwordHash: credential.passwordHash,
				role: credential.role as string,
				isEmailVerified: credential.isEmailVerified,
				status: credential.status as string,
			});
			yield* Effect.tryPromise({
				try: () => this.em.persist(entity).flush(),
				catch: (e: unknown) => new DbError({ message: "DB persist failed", statusCode: 500, cause: e }),
			});
			return credential;
		});
	}

	update(credential: Credential): Effect.Effect<Credential, DbError> {
		return Effect.gen(this, function* () {
			const entity = yield* Effect.tryPromise({
				try: () => this.em.findOneOrFail(CredentialEntity, { id: credential.id.toString() }),
				catch: (e: unknown) => new DbError({ message: "DB entity not found", statusCode: 404, cause: e }),
			});

			this.em.assign(entity, {
				email: credential.email.toString(),
				passwordHash: credential.passwordHash,
				role: credential.role as string,
				isEmailVerified: credential.isEmailVerified,
				status: credential.status as string,
			});

			yield* Effect.tryPromise({
				try: () => this.em.flush(),
				catch: (e: unknown) => new DbError({ message: "DB update failed", statusCode: 500, cause: e }),
			});
			return credential;
		});
	}
}
