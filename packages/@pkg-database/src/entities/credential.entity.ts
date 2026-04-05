import { Entity, Enum, Property } from "@mikro-orm/core";
import { BaseEntity } from "../common/base.entity";

@Entity({ tableName: "auth_accounts" })
export class CredentialEntity extends BaseEntity {
	@Property({ columnType: "varchar(255)", unique: true })
	email: string;

	@Property({ columnType: "varchar(255)" })
	passwordHash: string;

	@Property({ columnType: "varchar(20)" })
	role: string = "USER";

	@Property({ columnType: "tinyint(1)", default: 0 })
	isEmailVerified: boolean = false;

	@Property({ columnType: "varchar(20)" })
	status: string = "ACTIVE";

	@Property({ columnType: "timestamp", default: "now()" })
	createdAt: Date = new Date();
}
