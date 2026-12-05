import { SAVE_KEY } from '#lib/game/logic.ts';
import type { Folder, Slot } from './saves';

/**
 * The browser side of the saves folder. Under the dev server it is a folder on
 * disk that the server reads and writes (`serverFolder`). Without one, as in
 * the built game, it is a folder chosen through the browser (Chrome and Edge
 * only), remembered between visits in IndexedDB; the browser asks again for
 * leave to use it after a reload, and only on a click.
 */

const LOADED_KEY = 'the-department.save.loaded';
const DATABASE = 'the-department.dev';
const STORE = 'handles';
const HANDLE = 'saves-folder';

interface PermittedHandle extends FileSystemDirectoryHandle {
	queryPermission(options: { mode: 'readwrite' }): Promise<PermissionState>;
	requestPermission(options: { mode: 'readwrite' }): Promise<PermissionState>;
}

type Picker = (options: { mode: 'readwrite'; id?: string }) => Promise<FileSystemDirectoryHandle>;

export function canChooseFolder(): boolean {
	return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
}

function database(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DATABASE, 1);
		request.onupgradeneeded = () => request.result.createObjectStore(STORE);
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

async function remember(handle: FileSystemDirectoryHandle | undefined): Promise<void> {
	const db = await database();
	await new Promise<void>((resolve, reject) => {
		const transaction = db.transaction(STORE, 'readwrite');
		if (handle) transaction.objectStore(STORE).put(handle, HANDLE);
		else transaction.objectStore(STORE).delete(HANDLE);
		transaction.oncomplete = () => resolve();
		transaction.onerror = () => reject(transaction.error);
	});
}

/** The folder chosen on an earlier visit, if any, and whether it may be used without asking. */
export async function rememberedFolder(): Promise<{ handle: FileSystemDirectoryHandle; granted: boolean } | undefined> {
	const db = await database();
	const handle = await new Promise<PermittedHandle | undefined>((resolve, reject) => {
		const request = db.transaction(STORE).objectStore(STORE).get(HANDLE);
		request.onsuccess = () => resolve(request.result as PermittedHandle | undefined);
		request.onerror = () => reject(request.error);
	});
	if (!handle) return undefined;
	return { handle, granted: (await handle.queryPermission({ mode: 'readwrite' })) === 'granted' };
}

/** Asks for leave to use a remembered folder again. Must be called from a click. */
export async function reconnect(handle: FileSystemDirectoryHandle): Promise<boolean> {
	return (await (handle as PermittedHandle).requestPermission({ mode: 'readwrite' })) === 'granted';
}

/** Opens the browser's folder picker. Must be called from a click. */
export async function chooseFolder(): Promise<FileSystemDirectoryHandle> {
	const handle = await (window as unknown as { showDirectoryPicker: Picker }).showDirectoryPicker({ mode: 'readwrite', id: 'department-saves' });
	await remember(handle);
	return handle;
}

export async function forgetFolder(): Promise<void> {
	await remember(undefined);
}

export function folderOf(handle: FileSystemDirectoryHandle): Folder {
	return {
		async names() {
			const names: string[] = [];
			for await (const name of handle.keys()) names.push(name);
			return names;
		},
		async read(name) {
			return (await (await handle.getFileHandle(name)).getFile()).text();
		},
		async write(name, text) {
			const writable = await (await handle.getFileHandle(name, { create: true })).createWritable();
			await writable.write(text);
			await writable.close();
		}
	};
}

/** The folder on disk that the dev server keeps saves in, if this page came from the dev server. Works in any browser. */
export async function serverFolder(): Promise<{ folder: Folder; path: string } | undefined> {
	const list = async (): Promise<{ folder: string; names: string[] }> => {
		const response = await fetch('/__saves');
		if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) throw new Error('No saves desk');
		return (await response.json()) as { folder: string; names: string[] };
	};
	try {
		const { folder: path } = await list();
		const folder: Folder = {
			names: async () => (await list()).names,
			async read(name) {
				const response = await fetch(`/__saves?${new URLSearchParams({ name })}`);
				if (!response.ok) throw new Error(`${name} could not be read`);
				return response.text();
			},
			async write(name, text) {
				const response = await fetch('/__saves', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, text }) });
				if (!response.ok) throw new Error(`${name} could not be written`);
			}
		};
		return { folder, path };
	} catch {
		return undefined;
	}
}

/** The save in play, as the game keeps it in this browser. Read and written at the moment of use. */
export const browserSlot: Slot = {
	get text() {
		return localStorage.getItem(SAVE_KEY);
	},
	set text(value) {
		if (value === null) localStorage.removeItem(SAVE_KEY);
		else localStorage.setItem(SAVE_KEY, value);
	},
	get loaded() {
		return localStorage.getItem(LOADED_KEY);
	},
	set loaded(value) {
		if (value === null) localStorage.removeItem(LOADED_KEY);
		else localStorage.setItem(LOADED_KEY, value);
	}
};
