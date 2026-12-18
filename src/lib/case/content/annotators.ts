/**
 * Everyone who adds to a sheet someone else has written: notes, words put in, corrections and signatures. The
 * markup says only that something was added. What it was added with, and how it is drawn, comes from here, from
 * who added it: a document names its annotators (`annotators`), and a mark is the first one's unless it is
 * numbered (`@2`).
 */
export type Instrument = 'ink' | 'copying-ink' | 'pencil' | 'copying-pencil' | 'press';
export type Colour = 'black' | 'violet' | 'green' | 'red' | 'graphite';

export interface Annotating {
	hardness?: 'soft' | 'hard';
	instrument: Instrument;
	colour: Colour;
	/** The font of the hand an annotator writes in (`html.hands` in the theme). No two writers share one, and an annotator who also writes whole documents has the same font in both. */
	lettering?: string;
	/**
	 * For what is added in type (`press`), which has no lettering: the fount it is set in, as a document's `face` has it.
	 * A printer's own imprint is in the printer's fount. Words that someone had printed on a sheet (an office's approval)
	 * name no fount and are in the type of the sheet they stand on.
	 */
	fount?: string;
	/** Whether the hand slopes backward. */
	backhand?: boolean;
	/** What can be seen of the hand itself, in words. */
	manner?: string;
	/** What only the designer knows. Never shown. */
	private?: string;
}

export const ANNOTATORS: Record<string, Annotating> = {
	hask: { instrument: 'copying-pencil', colour: 'violet', lettering: 'backhand', backhand: true, manner: 'a hand that slopes backward' },
	pell: { instrument: 'pencil', colour: 'red', lettering: 'registrar', manner: 'initialled O.P.' },
	'registry-pencil': { instrument: 'pencil', colour: 'graphite', lettering: 'clipped', manner: 'small and clipped, written against the field or line it belongs to' },
	'registry-stationery': { instrument: 'ink', colour: 'black', lettering: 'fair', manner: "a copyist's fair hand" },
	'department-files': { instrument: 'pencil', colour: 'graphite', lettering: 'plain', manner: 'plain and upright' },
	thackaberry: { instrument: 'ink', colour: 'green', lettering: 'court' },
	gribble: { instrument: 'ink', colour: 'black', lettering: 'scrawl', manner: 'the same hand and cleaner' },
	crake: { instrument: 'press', colour: 'black', fount: 'fount-crake' },
	'sacral-standards': { instrument: 'press', colour: 'black' }
};
