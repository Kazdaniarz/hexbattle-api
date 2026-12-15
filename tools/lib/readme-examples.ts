/*
 * The README's JSON examples: finding them, the data record an example of a real record shows (shortened only by
 * leaving whole fields out), and rewriting those examples, the index example's versions and the status line's data
 * release from the data with each example's shortening kept, so the README never falls behind the data. No dependencies at run time: the data branch check uses it before
 * anything is installed.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import type { Army, Tile } from '@hexbattle/schema';
import { deriveArmy, deriveTile } from './derive.ts';

/* * Finding the examples */

/** a ```json block followed by the schema it parses with */
const EXAMPLE = /```json\n([\s\S]*?)```\s*<!-- schema: (\w+) -->/g;
const OPENING = '```json\n';

export interface Example {
	schema: string;
	/** the JSON text */
	json: string;
	/** where the JSON text starts and ends in the README */
	start: number;
	end: number;
}

export function findExamples(readme: string): Example[] {
	return [...readme.matchAll(EXAMPLE)].map((match) => {
		const json = match[1] ?? '';
		const start = match.index + OPENING.length;
		return { schema: match[2] ?? '', json, start, end: start + json.length };
	});
}

/** examples that show a real record of data/ and must equal it */
export const RECORD_SCHEMAS: readonly string[] = ['ReleaseArmy', 'ReleaseTile', 'Mechanic', 'MarkerType'];

/** Fields an example may leave out to stay short; any other field of the record must be shown, so new fields reach the README. */
const SHORTENED: Readonly<Record<string, readonly string[]>> = { ReleaseArmy: ['tiles'] };

/* * The data release the README names */

/** the status line's data release (only that line: the README names older releases elsewhere) */
const STATUS = /^(> \*\*Status:[^\n]*?data release )(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)/m;
/** the index example's data version */
const DATASET = /("dataset_version": ")[^"]*(")/;

/** the data release the status line names; undefined when it names none */
export function statusVersion(readme: string): string | undefined {
	return STATUS.exec(readme)?.[2];
}

/**
 * The README without what follows the data – the JSON of every example of a real record, the status line's data
 * release and the index example's data version – so what is left is what a data change may not touch
 */
export function withoutDataParts(readme: string): string {
	let text = readme.replace(STATUS, '$1');
	for (const example of findExamples(text).reverse()) {
		const json = RECORD_SCHEMAS.includes(example.schema)
			? ''
			: example.schema === 'Index'
				? example.json.replace(DATASET, '$1$2')
				: example.json;
		text = text.slice(0, example.start) + json + text.slice(example.end);
	}
	return text;
}

/* * Records */

/** a data file (path inside data/) as parsed JSON */
export type ReadData = (file: string) => unknown;

/** reads data files from a data folder, each once */
export function dataReader(dataDir: string): ReadData {
	const cache = new Map<string, unknown>();
	return (file) => {
		if (!cache.has(file)) cache.set(file, JSON.parse(readFileSync(path.join(dataDir, file), 'utf8')));
		return cache.get(file);
	};
}

type Item = Record<string, unknown> & { id: string };

const itemsOf = (value: unknown, key: string): Item[] => (value as Record<string, Item[] | undefined>)[key] ?? [];

/** the whole record of data/ an example names; undefined when it is not there */
function fullRecord(schema: string, id: string, read: ReadData): Item | undefined {
	const army = id.split('.')[0] ?? '';
	switch (schema) {
		case 'ReleaseArmy':
			return /^[a-z0-9_]+$/.test(id) ? (read(`armies/${id}.json`) as Item) : undefined;
		case 'ReleaseTile':
			return /^[a-z0-9_]+$/.test(army)
				? itemsOf(read(`armies/${army}.json`), 'tiles').find((t) => t.id === id)
				: undefined;
		case 'Mechanic':
			return itemsOf(read('mechanics.json'), 'mechanics').find((m) => m.id === id);
		case 'MarkerType':
			return itemsOf(read('markers.json'), 'markers').find((m) => m.id === id);
		default:
			return undefined;
	}
}

/** the record an example shows: the data record without the fields the example may leave out */
export function shownRecord(schema: string, id: string, read: ReadData): Record<string, unknown> | undefined {
	let record: Item | undefined;
	try {
		record = fullRecord(schema, id, read);
	} catch {
		// ? no such data file
		return undefined;
	}
	if (record === undefined) return undefined;
	const left = SHORTENED[schema] ?? [];
	return Object.fromEntries(Object.entries(record).filter(([key]) => !left.includes(key)));
}

/** the values the build adds to a record (`derived`) */
function derivedOf(schema: string, record: Item): unknown {
	return schema === 'ReleaseArmy' ? deriveArmy(record as unknown as Army) : deriveTile(record as unknown as Tile);
}

/* * Layout */

/**
 * JSON on one line: Prettier then breaks only what does not fit, which is exactly the layout of the README's
 * examples (none keeps an object open that would fit)
 */
function oneLine(value: unknown): string {
	if (Array.isArray(value)) return `[${value.map(oneLine).join(', ')}]`;
	if (value === null || typeof value !== 'object') return JSON.stringify(value);
	const fields = Object.entries(value).map(([key, item]) => `${JSON.stringify(key)}: ${oneLine(item)}`);
	return fields.length === 0 ? '{}' : `{ ${fields.join(', ')} }`;
}

/* * Sync */

/** the versions the README names: the `@hexbattle/schema` version and the data release (package.json) */
export interface Versions {
	schema: string;
	dataset: string;
}

/** what an example should show now; undefined = it is not an example the data decides */
function currentValue(example: Example, read: ReadData, versions: Versions): Record<string, unknown> | undefined {
	const shown = JSON.parse(example.json) as Record<string, unknown>;
	if (example.schema === 'Index') {
		const meta = shown['meta'] as Record<string, unknown> | undefined;
		return meta === undefined
			? shown
			: { ...shown, meta: { ...meta, dataset_version: versions.dataset, schema_version: versions.schema } };
	}
	if (!RECORD_SCHEMAS.includes(example.schema)) return undefined;
	const id = String(shown['id']);
	const record = shownRecord(example.schema, id, read);
	if (record === undefined) throw new Error(`${example.schema} ${id} is not in data/`);
	if (!('derived' in shown)) return record;
	return { ...record, derived: derivedOf(example.schema, fullRecord(example.schema, id, read) as Item) };
}

/**
 * The README with every example of a real record equal to its record in data/, the index example's versions and
 * the status line's data release current; `changed` names what changed. Unchanged examples keep their text;
 * changed ones are written on one line and need Prettier afterwards (the repository's formatting lays them out).
 */
export function syncReadme(readme: string, read: ReadData, versions: Versions): { text: string; changed: string[] } {
	let text = readme;
	const changed: string[] = [];
	for (const example of findExamples(readme).reverse()) {
		const value = currentValue(example, read, versions);
		if (value === undefined || isDeepStrictEqual(value, JSON.parse(example.json))) continue;
		const json = `${oneLine(value)}\n`;
		text = text.slice(0, example.start) + json + text.slice(example.end);
		changed.unshift(example.schema === 'Index' ? 'Index' : `${example.schema} ${String(value['id'])}`);
	}
	const status = statusVersion(text);
	if (status !== undefined && status !== versions.dataset) {
		text = text.replace(STATUS, `$1${versions.dataset}`);
		changed.unshift('Status');
	}
	return { text, changed };
}
