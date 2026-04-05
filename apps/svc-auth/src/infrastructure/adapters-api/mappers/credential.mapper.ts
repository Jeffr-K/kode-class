import type { CredentialEntity } from "@pkg-database/dsl";
import { morphism } from "morphism";
import type { AccountStatus, Credential, Role } from "../../../domain/aggregates/credential";
import type { AccountId } from "../../../domain/values/account-id";
import type { Email } from "../../../domain/values/email";

/**
 * DB Entity -> Domain Aggregate 매핑 스키마
 */
export const credentialDomainSchema = {
	id: (entity: CredentialEntity) => entity.id as AccountId,
	email: (entity: CredentialEntity) => entity.email as Email,
	passwordHash: (entity: CredentialEntity) => entity.passwordHash as string,
	role: (entity: CredentialEntity) => entity.role as Role,
	isEmailVerified: (entity: CredentialEntity) => entity.isEmailVerified,
	status: (entity: CredentialEntity) => entity.status as AccountStatus,
	createdAt: (entity: CredentialEntity) => entity.createdAt,
};

/**
 * Entity -> Domain 변환 도우미 함수
 */
export const toCredentialDomain = (entity: CredentialEntity): Credential => {
	return morphism(credentialDomainSchema, entity);
};
