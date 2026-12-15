/*
 * Data branches (data/…): the dashboard publishes through pull requests from such branches, and the server that
 * deploys main runs this repository's own tools. So a data branch may change only the data – data/, the image
 * manifest, the changelog, the version number in package.json and the README's examples of data records and its
 * data release (which follow the data) – never code, workflows or dependencies.
 */
import { withoutDataParts } from './readme-examples.ts';

/** the files a data branch may change besides package.json's version and the README's data parts */
const ALLOWED = [/^data\/[\w./-]+$/, /^assets\.manifest\.json$/, /^CHANGELOG\.md$/];

/** a file's text at the base and at the branch */
export interface Change {
	base: string;
	head: string;
}

/** package.json with its version left out, for comparing everything else */
function withoutVersion(text: string): string {
	const parsed = JSON.parse(text) as Record<string, unknown>;
	delete parsed['version'];
	return JSON.stringify(parsed);
}

/**
 * The problems of a data branch: changed files outside the data, a package.json change beyond its version, or a
 * README change outside its examples of data records and its data release. `texts` holds those two files at the base and at the branch
 * (only needed when they changed).
 */
export function dataBranchProblems(
	files: readonly string[],
	texts: Partial<Record<'package.json' | 'README.md', Change>> = {},
): string[] {
	const problems: string[] = [];
	for (const file of files) {
		if (file === 'package.json') {
			const change = texts['package.json'];
			if (change === undefined || withoutVersion(change.base) !== withoutVersion(change.head))
				problems.push('package.json: only the version may change on a data branch');
			continue;
		}
		if (file === 'README.md') {
			const change = texts['README.md'];
			if (change === undefined || withoutDataParts(change.base) !== withoutDataParts(change.head))
				problems.push('README.md: only the examples of data records may change on a data branch');
			continue;
		}
		if (file.includes('..') || !ALLOWED.some((pattern) => pattern.test(file)))
			problems.push(`${file}: not a data file`);
	}
	return problems;
}
