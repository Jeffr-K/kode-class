import { Migration } from "@mikro-orm/migrations";

export class Migration20260404151114 extends Migration {
	override async up(): Promise<void> {
		this.addSql(
			`create table \`courses\` (\`id\` varchar(36) not null, \`created_at\` datetime not null, \`updated_at\` datetime not null, \`instructor_id\` varchar(36) not null, \`title\` varchar(255) not null, \`description\` text null, \`price\` decimal(10,2) not null, \`level\` enum('BEGINNER', 'INTERMEDIATE', 'ADVANCED') not null, \`status\` enum('DRAFT', 'PUBLISHED', 'ARCHIVED') not null default 'DRAFT', primary key (\`id\`)) default character set utf8mb4 engine = InnoDB;`,
		);

		this.addSql(
			`create table \`feedbacks\` (\`id\` varchar(36) not null, \`created_at\` datetime not null, \`updated_at\` datetime not null, \`user_id\` varchar(36) not null, \`course_id\` varchar(36) not null, \`order_id\` varchar(36) not null, \`rating\` tinyint not null, \`content\` text null, primary key (\`id\`)) default character set utf8mb4 engine = InnoDB;`,
		);

		this.addSql(
			`create table \`orders\` (\`id\` varchar(36) not null, \`created_at\` datetime not null, \`updated_at\` datetime not null, \`user_id\` varchar(36) not null, \`course_id\` varchar(36) not null, \`status\` enum('PENDING', 'CONFIRMED', 'CANCELLED', 'REFUNDED') not null default 'PENDING', \`total_amount\` decimal(10,2) not null, primary key (\`id\`)) default character set utf8mb4 engine = InnoDB;`,
		);
	}

	override async down(): Promise<void> {
		this.addSql(`drop table if exists \`courses\`;`);

		this.addSql(`drop table if exists \`feedbacks\`;`);

		this.addSql(`drop table if exists \`orders\`;`);
	}
}
