/*
 * The README follows the data by itself: the sync rewrites the examples of real records, the index example's
 * versions and the status line's data release from data/ and the versions, keeps each example's shortening and
 * layout, and leaves the rest of the README alone.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';
import { describe, expect, it } from 'vitest';
import {
	dataReader,
	type Example,
	findExamples,
	RECORD_SCHEMAS,
	shownRecord,
	statusVersion,
	syncReadme,
	withoutDataParts,
} from '../tools/lib/readme-examples.ts';

const README_FILE = fileURLToPath(new URL('../README.md', import.meta.url));
const README = readFileSync(README_FILE, 'utf8');
const DATA_DIR = fileURLToPath(new URL('../data/', import.meta.url));
const read = dataReader(DATA_DIR);
const SCHEMA_VERSION = (
	JSON.parse(readFileSync(fileURLToPath(new URL('../packages/schema/package.json', import.meta.url)), 'utf8')) as {
		version: string;
	}
).version;
const DATASET_VERSION = (
	JSON.parse(readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8')) as { version: string }
).version;
const VERSIONS = { schema: SCHEMA_VERSION, dataset: DATASET_VERSION };

/** the data with some records changed the way the dashboard changes them */
function changedData(change: (file: string, value: Record<string, unknown>) => void) {
	return (file: string): unknown => {
		const value = structuredClone(read(file)) as Record<string, unknown>;
		change(file, value);
		return value;
	};
}

interface Feature {
	mechanic: string;
	at?: { slot: string };
	category?: string;
	pos?: { x: number; y: number };
}
interface Tile {
	id: string;
	faces: { features: Feature[] }[];
}

/** a tile the README shows, and its army */
const ARMY = 'moloch';
const TILE = 'moloch.szturmowiec';
const ARMY_FILE = `armies/${ARMY}.json`;
interface Army {
	display: { colors: { primary: string } };
	tiles: Tile[];
}
// ? values no record has now, so the tests hold whatever the data says
const PRIMARY = (read(ARMY_FILE) as Army).display.colors.primary === '#0A0B0C' ? '#0C0B0A' : '#0A0B0C';
const POS = { x: 0.123456, y: -0.4321 };

const tileOf = (value: Record<string, unknown>) => {
	const tile = (value as unknown as Army).tiles.find((item) => item.id === TILE);
	if (tile?.faces[0] === undefined) throw new Error(`no ${TILE} in the data`);
	return tile.faces[0];
};

/** the army's primary colour and a badge's exact position, as the dashboard's tile inspector changes them */
const edited = changedData((file, value) => {
	if (file !== ARMY_FILE) return;
	(value as unknown as Army).display.colors.primary = PRIMARY;
	const badge = tileOf(value).features.find((feature) => feature.mechanic === 'toughness');
	if (badge === undefined) throw new Error(`no Wytrzymałość badge on ${TILE}`);
	badge.pos = POS;
});

const prettierOptions = { ...(await resolveConfig(README_FILE)), filepath: README_FILE };
const EDITED_EXAMPLES = [`ReleaseArmy ${ARMY}`, `ReleaseTile ${TILE}`];
const isEdited = (example: Example) => /"id": "(moloch|moloch\.szturmowiec)"/.test(example.json.split('\n')[1] ?? '');

describe('README sync', () => {
	it('leaves a README that matches the data as it is', () => {
		expect(syncReadme(README, read, VERSIONS)).toEqual({ text: README, changed: [] });
	});

	it('brings stale examples back to their records (once formatted, as the tool does)', async () => {
		const stale = await format(syncReadme(README, edited, VERSIONS).text, prettierOptions);
		expect(stale).not.toBe(README);
		const synced = syncReadme(stale, read, VERSIONS);
		expect(synced.changed).toEqual(EDITED_EXAMPLES);
		expect(await format(synced.text, prettierOptions)).toBe(README);
	});

	it('follows edited records, keeping the shortening and the rest of the README', async () => {
		const synced = syncReadme(README, edited, VERSIONS);
		expect(synced.changed).toEqual(EDITED_EXAMPLES);
		const text = await format(synced.text, prettierOptions);
		expect(withoutDataParts(text)).toBe(withoutDataParts(README));
		const before = findExamples(README);
		const after = findExamples(text);
		expect(after.map((example) => example.schema)).toEqual(before.map((example) => example.schema));
		after.forEach((example, index) => {
			if (!isEdited(example)) expect(example.json).toBe(before[index]?.json);
			if (!RECORD_SCHEMAS.includes(example.schema)) return;
			const { derived, ...shown } = JSON.parse(example.json) as Record<string, unknown>;
			if (example.schema.startsWith('Release'))
				expect(derived, `${example.schema} ${String(shown['id'])} keeps its derived values`).toBeDefined();
			expect(shown).toEqual(shownRecord(example.schema, String(shown['id']), edited));
		});
		expect(text).toContain(`"primary": "${PRIMARY}"`);
		expect(text).toContain(`"pos": { "x": ${String(POS.x)}, "y": ${String(POS.y)} }`);
	});

	it('recomputes the derived values the build adds', () => {
		const derivedHp = (readme: string) => {
			const tile = findExamples(readme).find((item) => item.json.includes(`"${TILE}"`));
			return (JSON.parse(tile?.json ?? '{}') as { derived: { hp: number } }).derived.hp;
		};
		const tougher = changedData((file, value) => {
			if (file === ARMY_FILE)
				tileOf(value).features.push({ mechanic: 'toughness', at: { slot: 'c1' }, category: 'unit' });
		});
		expect(derivedHp(syncReadme(README, tougher, VERSIONS).text)).toBe(derivedHp(README) + 1);
	});

	it('names the current schema version in the index example', () => {
		const synced = syncReadme(README, read, { ...VERSIONS, schema: '9.8.7' });
		expect(synced.changed).toEqual(['Index']);
		const index = findExamples(synced.text).find((item) => item.schema === 'Index');
		expect((JSON.parse(index?.json ?? '{}') as { meta: { schema_version: string } }).meta.schema_version).toBe(
			'9.8.7',
		);
	});

	it('names the data release in the status line and the index example', async () => {
		const synced = syncReadme(README, read, { ...VERSIONS, dataset: '7.16.5' });
		expect(synced.changed).toEqual(['Status', 'Index']);
		const text = await format(synced.text, prettierOptions);
		expect(statusVersion(text)).toBe('7.16.5');
		const index = findExamples(text).find((item) => item.schema === 'Index');
		expect((JSON.parse(index?.json ?? '{}') as { meta: { dataset_version: string } }).meta.dataset_version).toBe(
			'7.16.5',
		);
		expect(withoutDataParts(text)).toBe(withoutDataParts(README));
		// ? only the status line: the README's other releases keep their numbers
		expect(text.match(/data release \d+\.\d+\.\d+/g)?.slice(1)).toEqual(
			README.match(/data release \d+\.\d+\.\d+/g)?.slice(1),
		);
	});

	it('fails on an example whose record is gone from the data', () => {
		const marker = findExamples(README).find((item) => item.schema === 'MarkerType');
		const id = String((JSON.parse(marker?.json ?? '{}') as { id?: string }).id);
		const gone = (file: string): unknown =>
			file === 'markers.json' ? { ...(read(file) as object), markers: [] } : read(file);
		expect(() => syncReadme(README, gone, VERSIONS)).toThrow(`MarkerType ${id} is not in data/`);
	});
});
