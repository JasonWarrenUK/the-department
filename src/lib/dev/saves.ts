import { SECTIONS } from '#lib/case/content/index.ts';
import type { Save } from '#lib/game/logic.ts';

/**
 * Saves kept as files in a folder the developer chooses, so that several
 * states of the file can be tried in turn. The save in play stays where the
 * game keeps it (the slot); a save is loaded by copying its file into the slot
 * and unloaded by writing the slot back to its file. No save in play is ever
 * replaced unless it is already kept in a file.
 */

/** The folder's own note of which save is the default. Not a save. */
export const MANIFEST = 'saves.json';

/** A folder of saves, by file name. */
export interface Folder {
	names(): Promise<string[]>;
	read(name: string): Promise<string>;
	write(name: string, text: string): Promise<void>;
}

/** The save in play and the file it was loaded from, if any. */
export interface Slot {
	text: string | null;
	loaded: string | null;
}

export interface Manifest {
	/** The save put in play when another is unloaded. */
	default?: string;
}

export interface SaveSummary {
	clerk: string;
	findings: number;
	of: number;
	documents: number;
	read: number;
	ended: boolean;
}

export interface KeptSave {
	name: string;
	summary: SaveSummary;
}

export type Outcome = { done: true; said: string } | { done: false; said: string };

/** A save, if the text is one: the game's own form, with a file begun. */
export function parseSave(text: string | null): Save | undefined {
	if (!text) return undefined;
	try {
		const parsed = JSON.parse(text) as Partial<Save>;
		return parsed.version === 2 && parsed.started === true && typeof parsed.clerk?.given === 'string' ? (parsed as Save) : undefined;
	} catch {
		return undefined;
	}
}

export function summarise(save: Save): SaveSummary {
	return {
		clerk: save.clerk.given,
		findings: save.countersigned.length,
		of: SECTIONS.length,
		documents: save.pulled.length,
		read: save.read.length,
		ended: save.ended
	};
}

/** A file name made from whatever the developer calls the save. */
export function fileName(title: string): string {
	const slug = title
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
	return `${slug || 'save'}.json`;
}

export async function readManifest(folder: Folder): Promise<Manifest> {
	if (!(await folder.names()).includes(MANIFEST)) return {};
	try {
		return JSON.parse(await folder.read(MANIFEST)) as Manifest;
	} catch {
		return {};
	}
}

/** Every save in the folder, A to Z. Other files are passed over. */
export async function listSaves(folder: Folder): Promise<KeptSave[]> {
	const kept: KeptSave[] = [];
	for (const name of (await folder.names()).filter((candidate) => candidate.endsWith('.json') && candidate !== MANIFEST).sort()) {
		const save = parseSave(await folder.read(name));
		if (save) kept.push({ name, summary: summarise(save) });
	}
	return kept;
}

export async function setDefault(folder: Folder, name: string): Promise<void> {
	await folder.write(MANIFEST, JSON.stringify({ ...(await readManifest(folder)), default: name }, null, '\t'));
}

/** Writes the save in play back to the file it came from. */
export async function writeBack(folder: Folder, slot: Slot): Promise<boolean> {
	if (!slot.loaded || !parseSave(slot.text)) return false;
	await folder.write(slot.loaded, slot.text!);
	return true;
}

/** Keeps the save in play as a new file and treats it as loaded from there. The first save kept becomes the default. */
export async function keep(folder: Folder, slot: Slot, title: string): Promise<Outcome> {
	if (!parseSave(slot.text)) return { done: false, said: 'There is no save in play to keep.' };
	const name = fileName(title);
	if ((await folder.names()).includes(name)) return { done: false, said: `${name} is already in the folder. Choose another name.` };
	await writeBack(folder, slot);
	await folder.write(name, slot.text!);
	slot.loaded = name;
	if (!(await readManifest(folder)).default) await setDefault(folder, name);
	return { done: true, said: `The save in play is kept as ${name}.` };
}

/** Whether there is a save in play that is in no file of this folder. */
export async function needsKeeping(folder: Folder, slot: Slot): Promise<boolean> {
	return !!parseSave(slot.text) && !(slot.loaded && (await folder.names()).includes(slot.loaded));
}

/**
 * Called when the folder is first chosen: a save in play that is in no file
 * is kept there at once, so that nothing done here can lose it.
 */
export async function connect(folder: Folder, slot: Slot): Promise<Outcome> {
	if (!(await needsKeeping(folder, slot))) return { done: true, said: 'Folder connected.' };
	slot.loaded = null;
	const base = fileName(`${parseSave(slot.text)!.clerk.given} playthrough`).replace(/\.json$/, '');
	const names = await folder.names();
	let title = base;
	for (let count = 2; names.includes(`${title}.json`); count += 1) title = `${base}-${count}`;
	const kept = await keep(folder, slot, title);
	return { done: true, said: `Folder connected. ${kept.said}` };
}

/** Puts a kept save in play, writing the one in play back to its file first. */
export async function load(folder: Folder, slot: Slot, name: string): Promise<Outcome> {
	if (parseSave(slot.text) && !slot.loaded) return { done: false, said: 'The save in play is in no file. Keep it first.' };
	const text = await folder.read(name);
	if (!parseSave(text)) return { done: false, said: `${name} is not a save.` };
	await writeBack(folder, slot);
	slot.text = text;
	slot.loaded = name;
	return { done: true, said: `${name} is in play.` };
}

/** Writes the save in play back to its file and puts the default in play, or nothing if it was the default. */
export async function unload(folder: Folder, slot: Slot): Promise<Outcome> {
	if (!slot.loaded) return { done: false, said: 'No kept save is in play.' };
	const was = slot.loaded;
	await writeBack(folder, slot);
	const fallback = (await readManifest(folder)).default;
	if (fallback && fallback !== was && (await folder.names()).includes(fallback)) {
		slot.text = await folder.read(fallback);
		slot.loaded = fallback;
		return { done: true, said: `${was} is written back and put away; ${fallback} is in play.` };
	}
	slot.text = null;
	slot.loaded = null;
	return { done: true, said: `${was} is written back and put away; no save is in play.` };
}
