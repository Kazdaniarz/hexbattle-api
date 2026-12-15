/*
 * Rewrites the README's examples of real records from data/ and its versions (the index example's, the status
 * line's data release) from package.json and the schema package, keeping each example's shortening and layout, then formats the README with the repository's Prettier. The dashboard runs
 * it on every publication, so a data change never leaves the README behind; it works the same by hand.
 * Usage: node tools/readme-sync.ts
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';
import { dataReader, syncReadme } from './lib/readme-examples.ts';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const README = path.join(ROOT, 'README.md');

const versionOf = async (file: string) =>
	(JSON.parse(await readFile(path.join(ROOT, file), 'utf8')) as { version: string }).version;
const versions = {
	schema: await versionOf(path.join('packages', 'schema', 'package.json')),
	dataset: await versionOf('package.json'),
};
const text = await readFile(README, 'utf8');

let synced;
try {
	synced = syncReadme(text, dataReader(path.join(ROOT, 'data')), versions);
} catch (error) {
	console.error(`✖ README: ${error instanceof Error ? error.message : String(error)} – change the example by hand`);
	process.exit(1);
}
if (synced.changed.length === 0) {
	console.log('✔ README: matches the data');
	process.exit(0);
}
await writeFile(README, await format(synced.text, { ...(await resolveConfig(README)), filepath: README }));
console.log(`✔ README: follows the data – ${synced.changed.join(', ')}`);
