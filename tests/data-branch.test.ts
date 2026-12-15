/*
 * Data branches may change only the data: data/, the image manifest, the changelog, package.json's version and
 * the README's examples of data records and data release.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { dataBranchProblems } from '../tools/lib/data-branch.ts';
import { findExamples, statusVersion } from '../tools/lib/readme-examples.ts';

const README = readFileSync(fileURLToPath(new URL('../README.md', import.meta.url)), 'utf8');

/** the README with some of its JSON examples changed */
function withExamples(readme: string, change: (schema: string, value: Record<string, unknown>) => void): string {
	let text = readme;
	for (const example of findExamples(readme).reverse()) {
		const value = JSON.parse(example.json) as Record<string, unknown>;
		change(example.schema, value);
		const json = `${JSON.stringify(value, null, '\t')}\n`;
		if (json !== `${JSON.stringify(JSON.parse(example.json), null, '\t')}\n`)
			text = text.slice(0, example.start) + json + text.slice(example.end);
	}
	return text;
}

const pkg = (version: string, extra = '') => `{\n\t"name": "x",\n\t"version": "${version}"${extra}\n}\n`;

describe('data branch check', () => {
	it('accepts data, manifest, changelog and a new version', () => {
		expect(
			dataBranchProblems(['data/armies/moloch.json', 'assets.manifest.json', 'CHANGELOG.md', 'package.json'], {
				'package.json': { base: pkg('0.1.0'), head: pkg('0.1.1') },
			}),
		).toEqual([]);
	});

	it('accepts a README whose examples of data records follow the data', () => {
		const head = withExamples(README, (schema, value) => {
			if (schema === 'ReleaseArmy') value['official'] = !value['official'];
			if (schema === 'MarkerType') value['size'] = 'small';
		});
		expect(head).not.toBe(README);
		expect(dataBranchProblems(['README.md'], { 'README.md': { base: README, head } })).toEqual([]);
	});

	it('accepts a README that names the new data release', () => {
		const version = statusVersion(README) ?? '';
		const head = README.replace(`data release ${version}`, 'data release 0.99.0').replace(
			`"dataset_version": "${version}"`,
			'"dataset_version": "0.99.0"',
		);
		expect(statusVersion(head)).toBe('0.99.0');
		expect(head).toContain('"dataset_version": "0.99.0"');
		expect(dataBranchProblems(['README.md'], { 'README.md': { base: README, head } })).toEqual([]);
	});

	it('refuses README changes outside the examples of data records', () => {
		const refused = ['README.md: only the examples of data records may change on a data branch'];
		const text = README.replace('## Development', '## Development\n\nSomething else.');
		const index = withExamples(README, (schema, value) => {
			if (schema === 'Index') value['note'] = 'changed';
		});
		const schema = withExamples(README, (name, value) => {
			if (name === 'Index') (value['meta'] as Record<string, unknown>)['schema_version'] = '0.0.1';
		});
		const otherRelease = README.replace('data release 0.8.0', 'data release 0.8.1');
		expect(text).not.toBe(README);
		expect(index).not.toBe(README);
		expect(schema).not.toBe(README);
		expect(otherRelease).not.toBe(README);
		expect(dataBranchProblems(['README.md'], { 'README.md': { base: README, head: schema } })).toEqual(refused);
		expect(dataBranchProblems(['README.md'], { 'README.md': { base: README, head: otherRelease } })).toEqual(
			refused,
		);
		expect(dataBranchProblems(['README.md'], { 'README.md': { base: README, head: text } })).toEqual(refused);
		expect(dataBranchProblems(['README.md'], { 'README.md': { base: README, head: index } })).toEqual(refused);
		expect(dataBranchProblems(['README.md'])).toEqual(refused);
	});

	it('refuses code, workflows, the lockfile and other package.json changes', () => {
		expect(
			dataBranchProblems(['tools/build.ts', '.github/workflows/ci.yml', 'pnpm-lock.yaml', 'data/../tools/x.ts']),
		).toEqual([
			'tools/build.ts: not a data file',
			'.github/workflows/ci.yml: not a data file',
			'pnpm-lock.yaml: not a data file',
			'data/../tools/x.ts: not a data file',
		]);
		expect(
			dataBranchProblems(['package.json'], {
				'package.json': { base: pkg('0.1.0'), head: pkg('0.1.1', ',\n\t"scripts": {}') },
			}),
		).toEqual(['package.json: only the version may change on a data branch']);
	});
});
