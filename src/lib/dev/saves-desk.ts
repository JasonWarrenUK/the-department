import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

/**
 * The dev server's side of the saves folder: a folder on disk that the /dev
 * page reads and writes through `/__saves`, so that saves can be kept in any
 * browser. It runs only under `vite dev`; the built game has no server. Only
 * plain `.json` names directly inside the folder are ever read or written.
 */

export interface DeskReply {
	status: number;
	type: 'application/json' | 'text/plain';
	body: string;
}

export interface DeskRequest {
	method: string;
	/** The query string, without the `?`. */
	query: string;
	contentType: string | undefined;
	body: string;
}

/** A file name the desk will touch: one `.json` file directly in the folder, nothing above it or beside it. */
export function isSaveName(name: unknown): name is string {
	return typeof name === 'string' && name.length <= 120 && basename(name) === name && /^\w[\w .()-]*\.json$/.test(name);
}

const reply = (status: number, value: unknown): DeskReply => ({ status, type: 'application/json', body: JSON.stringify(value) });

/** Answers one request to `/__saves` against the folder. */
export function answer(folder: string, request: DeskRequest): DeskReply {
	if (request.method === 'GET') {
		const name = new URLSearchParams(request.query).get('name');
		if (name === null) return reply(200, { folder, names: existsSync(folder) ? readdirSync(folder).filter(isSaveName).sort() : [] });
		if (!isSaveName(name)) return reply(400, { error: 'bad name' });
		const path = join(folder, name);
		return existsSync(path) ? { status: 200, type: 'text/plain', body: readFileSync(path, 'utf8') } : reply(404, { error: 'no such save' });
	}
	if (request.method !== 'POST') return reply(405, { error: 'GET or POST' });
	// Another site cannot send this type without asking first, and is never answered.
	if (!request.contentType?.startsWith('application/json')) return reply(415, { error: 'JSON only' });
	let sent: { name?: unknown; text?: unknown };
	try {
		sent = JSON.parse(request.body) as typeof sent;
		if (typeof sent.text !== 'string') throw new Error('no text');
		JSON.parse(sent.text);
	} catch {
		return reply(400, { error: 'not a save' });
	}
	if (!isSaveName(sent.name)) return reply(400, { error: 'bad name' });
	mkdirSync(folder, { recursive: true });
	// Written beside the save and then put in its place, so that a write cut short (the server stopped, the machine asleep) leaves the old save whole. The listing passes over the `.tmp` file.
	const path = join(folder, sent.name);
	writeFileSync(`${path}.tmp`, sent.text);
	renameSync(`${path}.tmp`, path);
	return reply(200, { saved: true });
}
