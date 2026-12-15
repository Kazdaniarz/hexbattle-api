/*
 * The part of `pnpm check` a data change can break: the formatting and the tests (the data itself, the README's
 * examples). The dashboard runs it on every publication before it goes to GitHub, so a publication that would fail
 * CI stops there, with the reason. The release build (build:release) runs before it.
 * Usage: node tools/check-data.ts
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const STEPS = [
	{ name: 'formatting', bin: 'node_modules/prettier/bin/prettier.cjs', args: ['--check', '.'] },
	{ name: 'tests', bin: 'node_modules/vitest/vitest.mjs', args: ['run'] },
];

for (const step of STEPS) {
	const result = spawnSync(process.execPath, [path.join(ROOT, step.bin), ...step.args], {
		cwd: ROOT,
		stdio: 'inherit',
	});
	if (result.status !== 0) {
		console.error(`✖ data check: ${step.name} failed`);
		process.exit(result.status ?? 1);
	}
}
console.log('✔ data check: formatting and tests pass');
