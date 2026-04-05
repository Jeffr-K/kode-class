import type { Config } from "jest";

const config: Config = {
	preset: "ts-jest",
	testEnvironment: "node",
	testTimeout: 60000,
	moduleNameMapper: {
		"^@rules-arch/hexagonal$": "<rootDir>/../../shared/@rules-arch/index.ts",
	},
};

export default config;
