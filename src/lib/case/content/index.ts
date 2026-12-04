import type { CaseDocument, RecordClass } from '../types';
import { BOX_DOCUMENTS } from './docs-boxes';
import { INDEX_DOCUMENTS } from './docs-index';
import { NAMES_DOCUMENTS } from './docs-names';
import { UI_TEXT } from './ui-text';
import { CROSS_DOCUMENTS, PERSONAL_DOCUMENTS, RECORD_DOCUMENTS } from './docs-records';

export * from './slips';
export * from './people';
export * from './names';
export * from './report';
export * from './hints';
export * from './ui-text';
export * from './cabinet';

export const DOCUMENTS: CaseDocument[] = [...BOX_DOCUMENTS, ...INDEX_DOCUMENTS, ...NAMES_DOCUMENTS, ...RECORD_DOCUMENTS, ...PERSONAL_DOCUMENTS, ...CROSS_DOCUMENTS];

export const DOCUMENT_BY_ID: Record<string, CaseDocument> = Object.fromEntries(DOCUMENTS.map((document) => [document.id, document]));

export const RECORD_CLASSES: Record<RecordClass, string> = UI_TEXT.terms.recordClasses;

/**
 * Peculiarities by which a machine, a fount or a hand is known. Each maps a
 * character to a CSS class, or to "=x" to write another character in its place.
 */
export const FACE_FLAWS: Record<string, Record<string, string>> = {
	'machine-14': { a: 'flaw-high', w: 'flaw-faint' },
	'machine-9': { o: 'flaw-filled' },
	'machine-11': { T: 'flaw-leans' },
	'machine-17': { '.': 'flaw-skip' },
	'fount-crake': { R: 'flaw-nicked' },
	upright: { e: '=ε', '7': 'flaw-crossed' },
	block: { '7': 'flaw-hooked' }
};

export const HEAD_LABELS: Record<string, string> = {
	s1: 'I. The Instrument',
	s2: 'II. The Press',
	s3: 'III. The Carriage',
	s4: 'IV. The Night of the Fourteenth',
	s5: 'V. The Protection',
	s6: 'VI. The Author',
	s7: 'VII. Subject F'
};
