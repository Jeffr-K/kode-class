import type { MySqlDriver } from "@mikro-orm/mysql";

export interface DatabaseModuleOptions {
	driver?: typeof MySqlDriver;
	host?: string;
	port?: number;
	dbName: string;
	user?: string;
	password: string;
	migrationsPath?: string;
	debug?: boolean;
	allowGlobalContext?: boolean;
}
