/**
 * Scans packages/@pkg-contracts-http/src/generated/ and rewrites src/index.ts
 * to re-export all generated files.
 * Run after `pnpm generate:api`.
 */

import { readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const generatedDir = join(root, "packages/@pkg-contracts-http/src/generated");
const indexFile = join(root, "packages/@pkg-contracts-http/src/index.ts");

function collectTsFiles(dir, files = []) {
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) {
			collectTsFiles(full, files);
		} else if (entry.endsWith(".ts") && !entry.endsWith(".d.ts")) {
			files.push(full);
		}
	}
	return files;
}

const tsFiles = collectTsFiles(generatedDir);
const indexDir = dirname(indexFile);

const grouped = {};
for (const file of tsFiles) {
	const rel = relative(generatedDir, file);
	const service = rel.split("/")[0];
	if (!grouped[service]) grouped[service] = [];
	grouped[service].push(
		`./${relative(indexDir, file).replace(/\\/g, "/").replace(/\.ts$/, "")}`,
	);
}

const lines = [];
for (const [service, paths] of Object.entries(grouped).sort()) {
	lines.push(`// ${service}`);
	for (const path of paths.sort()) {
		lines.push(`export * from "${path}";`);
	}
	lines.push("");
}

writeFileSync(indexFile, lines.join("\n"));
console.log(`✅ Updated ${indexFile} with ${tsFiles.length} generated file(s)`);
