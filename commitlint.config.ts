import type { UserConfig } from "@commitlint/types";

const config: UserConfig = {
	extends: ["@commitlint/config-conventional"],
	rules: {
		"type-enum": [
			2,
			"always",
			[
				"feat",
				"fix",
				"hotfix",
				"refactor",
				"chore",
				"docs",
				"test",
				"style",
				"perf",
				"ci",
				"build",
				"revert",
				"release",
			],
		],
		"subject-case": [2, "always", "sentence-case"],
		"header-max-length": [2, "always", 100],
	},
};

export default config;
