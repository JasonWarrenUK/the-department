import { UI_TEXT } from './ui-text';

type CabinetLabel = keyof typeof UI_TEXT.labels.PaperList;

export interface CabinetDrawerPlan {
	/** The `shelf` its documents carry. */
	shelf: string;
	label: CabinetLabel;
}

export interface CabinetGroupPlan {
	label: CabinetLabel;
	drawers: CabinetDrawerPlan[];
}

/**
 * The Reference Materials of the Filing Cabinet, in the order shown. Every
 * shelf that is not a box of papers has a drawer here; a test enforces it.
 * Papers sent down in a box are kept in the Lamp File under their Finding.
 */
export const REFERENCE_MATERIALS: CabinetGroupPlan[] = [
	{
		label: 'administrativeRecords',
		drawers: [
			{ shelf: 'Day books', label: 'dayBooks' },
			{ shelf: 'Registers and lists', label: 'registersAndLists' },
			{ shelf: 'Standing files', label: 'standingFiles' },
			{ shelf: 'Watch returns', label: 'watchReturns' },
			{ shelf: 'Examinations', label: 'examinations' },
			{ shelf: 'Seizure lists', label: 'seizureLists' },
			{ shelf: 'Opened post', label: 'openedPost' }
		]
	},
	{
		label: 'sociologicalReference',
		drawers: [
			{ shelf: 'Laws and instruments', label: 'lawsAndInstruments' },
			{ shelf: 'Printed matter', label: 'printedMatter' }
		]
	},
	{
		label: 'departmentMaterials',
		drawers: [
			{ shelf: 'The establishment', label: 'theEstablishment' },
			{ shelf: 'Personal files', label: 'personalFiles' },
			{ shelf: 'Registry cards', label: 'registryCards' },
			{ shelf: 'Nomenclatorial Register', label: 'nomenclatorialRegister' },
			{ shelf: 'Writing machines', label: 'writingMachines' },
			{ shelf: 'Cross-index sheets', label: 'crossIndexSheets' }
		]
	}
];

/** The name a shelf goes by in the Filing Cabinet and on the Desk. */
export function shelfLabel(shelf: string): string {
	const drawer = REFERENCE_MATERIALS.flatMap((group) => group.drawers).find((candidate) => candidate.shelf === shelf);
	return drawer ? UI_TEXT.labels.PaperList[drawer.label] : shelf;
}
