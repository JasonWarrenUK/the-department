import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { DeskRequest } from '../../src/lib/dev/saves-desk';

/** An empty folder of its own for one test. */
export function folder(): string {
	return mkdtempSync(join(tmpdir(), 'saves-desk-'));
}

export function get(name?: string): DeskRequest {
	return { method: 'GET', query: name === undefined ? '' : new URLSearchParams({ name }).toString(), contentType: undefined, body: '' };
}

export function post(name: string, text: string, contentType = 'application/json'): DeskRequest {
	return { method: 'POST', query: '', contentType, body: JSON.stringify({ name, text }) };
}
