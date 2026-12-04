import * as logic from '../../src/lib/game/logic';
import type { Folder, Slot } from '../../src/lib/dev/saves';

/** A folder held in memory, by file name. */
export function memoryFolder(files: Record<string, string> = {}): Folder & { files: Record<string, string> } {
	return {
		files,
		names: async () => Object.keys(files),
		read: async (name) => {
			if (!(name in files)) throw new Error(`no file ${name}`);
			return files[name];
		},
		write: async (name, text) => {
			files[name] = text;
		}
	};
}

/** A save begun by the given clerk, with as many Findings countersigned as asked. */
export function saveText(given: string, findings = 0): string {
	const save = logic.newSave();
	logic.startGame(save, given, 'woman');
	save.countersigned = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'].slice(0, findings);
	return JSON.stringify(save);
}

export function slot(text: string | null = null, loaded: string | null = null): Slot {
	return { text, loaded };
}
