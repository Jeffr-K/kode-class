import "tsarch/dist/jest";
import { getHexagonalRules } from "@rules-arch/hexagonal";

describe("hexagonal architecture", () => {
	const rules = getHexagonalRules("src");

	it("no cycles", async () => {
		await expect(rules.noCycles).toPassAsync();
	});

	it("domain does not depend on infrastructure", async () => {
		await expect(rules.domainNotDependOnInfrastructure).toPassAsync();
	});

	it("domain does not depend on application", async () => {
		await expect(rules.domainNotDependOnApplication).toPassAsync();
	});

	it("application does not depend on infrastructure", async () => {
		await expect(rules.applicationNotDependOnInfrastructure).toPassAsync();
	});
});
