import { execFile } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SLIPS } from '$lib/case/content';
import { NAME_PATTERN, canRename } from './canon';
import { renameCorrections, renameSource, renameText, type Rename } from './rename';

const CORRECTIONS = 'docs/review/corrections.json';

/** Files that hold names: the content and its tests, and the notes that record the canon. */
function filesOf(root: string): string[] {
	const within = (directory: string): string[] =>
		readdirSync(join(root, directory), { recursive: true })
			.map((name) => join(directory, String(name)))
			.filter((name) => /\.(ts|md)$/.test(name));
	return [...within('src'), ...within('tests'), ...within('docs'), 'CLAUDE.md'].filter((name) => !/(src\/lib\/review|tests\/fixtures)\/(canon|rename)/.test(name));
}

/** What every file would be after a change of name. Only those that differ. */
export function changesFor(root: string, rename: Rename): Map<string, string> {
	const changes = new Map<string, string>();
	for (const name of filesOf(root)) {
		const before = readFileSync(join(root, name), 'utf8');
		const after = name.endsWith('.ts') ? renameSource(before, rename) : rename.form ? before : renameText(before, rename);
		if (after !== before) changes.set(name, after);
	}
	return changes;
}

/** Whether a change may be made at all: the name is known, plain enough, and the new one is not in use. */
export function allowed(rename: Rename): boolean {
	const slip = SLIPS.find((candidate) => candidate.id === rename.slip);
	if (!slip || !canRename(slip) || !NAME_PATTERN.test(rename.to) || rename.from === rename.to) return false;
	if (!rename.form && slip.label !== rename.from) return false;
	return rename.form || !SLIPS.some((other) => other.id !== slip.id && other.label.toLowerCase() === rename.to.toLowerCase());
}

/** Puts a change of name to the game's tests, in a copy, so that the real files are never touched by one that fails. */
async function passes(root: string, changes: Map<string, string>): Promise<boolean> {
	const copy = mkdtempSync(join(tmpdir(), 'canon-'));
	try {
		for (const name of ['src', 'tests', 'docs', '.svelte-kit', '.claude', 'scripts', 'static', 'package.json', 'tsconfig.json', 'svelte.config.js', 'vite.config.ts', 'CLAUDE.md']) {
			if (existsSync(join(root, name))) cpSync(join(root, name), join(copy, name), { recursive: true });
		}
		symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'));
		for (const [name, text] of changes) writeFileSync(join(copy, name), text);
		return await new Promise((done) => {
			execFile(process.execPath, [join(root, 'node_modules/vitest/vitest.mjs'), 'run'], { cwd: copy, timeout: 120_000, env: { ...process.env, NODE_ENV: 'test' } }, (error) => done(!error));
		});
	} finally {
		rmSync(copy, { recursive: true, force: true });
	}
}

/** Changes a name everywhere. False, with nothing written, if it may not be changed or the game's tests refuse it. */
export async function applyRename(root: string, rename: Rename): Promise<boolean> {
	if (!allowed(rename)) return false;
	const changes = changesFor(root, rename);
	if (changes.size === 0 || !(await passes(root, changes))) return false;
	// Taken afresh, in case anything was saved while the tests ran.
	for (const [name, text] of changesFor(root, rename)) writeFileSync(join(root, name), text);
	const corrections = join(root, CORRECTIONS);
	if (existsSync(corrections)) writeFileSync(corrections, renameCorrections(readFileSync(corrections, 'utf8'), rename, new Date().toISOString()));
	mkdirSync(join(root, 'docs/review'), { recursive: true });
	return true;
}
