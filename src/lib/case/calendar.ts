import type { RepublicanDate } from './types';

export const MONTHS = [
	'Kindling',
	'Rime',
	'Thaw',
	'Sowing',
	'Fleece',
	'Hay',
	'Sheaf',
	'Must',
	'Tallow',
	'Smoke',
	'Slaughter',
	'Dark'
] as const;

export const DAYS = [
	'Lampday',
	'Inkday',
	'Loomday',
	'Kilnday',
	'Tallyday',
	'Saltday',
	'Hookday',
	'Bellday',
	'Ashday',
	'Idle'
] as const;

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const OLD_MONTHS = [
	{ name: 'January', length: 31 },
	{ name: 'February', length: 28 },
	{ name: 'March', length: 31 },
	{ name: 'April', length: 30 },
	{ name: 'May', length: 31 },
	{ name: 'June', length: 30 },
	{ name: 'July', length: 31 },
	{ name: 'August', length: 31 },
	{ name: 'September', length: 30 },
	{ name: 'October', length: 31 },
	{ name: 'November', length: 30 },
	{ name: 'December', length: 31 }
];

/** Days in the Republican year: twelve months of thirty, and five Founders' Days. */
export const REPUBLICAN_DAYS = 365;
/** Days on the old-calendar strip: the old year and enough of the next to see the Republican year out. */
export const OLD_STRIP_DAYS = 430;
/**
 * How far the old strip must be slid for the two to agree: 1 Kindling of
 * Year 31 fell on Saturday the 5th of February, the 36th day of the old year.
 */
export const TRUE_OFFSET = 35;

/** Name of the day within the ten-day. */
export function dayName(date: RepublicanDate): string {
	return DAYS[(date.day - 1) % 10];
}

/** "14 Tallow" */
export function formatDate(date: RepublicanDate): string {
	return `${date.day} ${MONTHS[date.month - 1]}`;
}

/** "14 Tallow, Kilnday" */
export function formatDateLong(date: RepublicanDate): string {
	return `${formatDate(date)}, ${dayName(date)}`;
}

export function sameDate(a: RepublicanDate | undefined, b: RepublicanDate | undefined): boolean {
	return !!a && !!b && a.month === b.month && a.day === b.day;
}

/** Position of a Republican date in its year, counting 1 Kindling as 0. */
export function republicanIndex(date: RepublicanDate): number {
	return (date.month - 1) * 30 + (date.day - 1);
}

export interface RepublicanDay {
	/** Undefined on the five Founders' Days, which belong to no month. */
	date?: RepublicanDate;
	label: string;
	dayName: string;
}

/** The Republican day at a position in the year. */
export function republicanDay(index: number): RepublicanDay {
	if (index >= 360) return { label: `Founders' Day ${index - 359}`, dayName: 'no work' };
	const date = { month: Math.floor(index / 30) + 1, day: (index % 30) + 1 };
	return { date, label: formatDate(date), dayName: dayName(date) };
}

/** Which weekday an old-strip day truly is, counting Monday as 0. The 1st of January was a Saturday. */
export function weekdayOf(oldIndex: number): number {
	return (5 + oldIndex) % 7;
}

export interface OldDay {
	weekday: string;
	day: number;
	month: string;
}

/** The old-calendar day at a position on the old strip, counting the 1st of January as 0. It was a Saturday. */
export function oldDay(index: number): OldDay {
	const weekday = WEEKDAYS[weekdayOf(index)];
	let day = index % 365;
	let month = 0;
	while (day >= OLD_MONTHS[month].length) {
		day -= OLD_MONTHS[month].length;
		month += 1;
	}
	return { weekday, day: day + 1, month: OLD_MONTHS[month].name };
}

/** Converts a Republican date of Year 31 to the old reckoning. */
export function toOldCalendar(date: RepublicanDate): OldDay {
	return oldDay(republicanIndex(date) + TRUE_OFFSET);
}

// The Church's year. It is reckoned on the old calendar, so everything here is a position on the old strip.

/** Position on the old strip of a day of the old year: `oldIndexOf(4, 9)` is the 9th of April. */
export function oldIndexOf(month: number, day: number): number {
	return OLD_MONTHS.slice(0, month - 1).reduce((days, entry) => days + entry.length, 0) + day - 1;
}

/**
 * The Paschal Canon of Ossmary, as the document of that name gives it. The
 * Term of a year falls nineteen days after that of the year before, and is
 * drawn back thirty when it would pass the 18th of April. Easter Day is the
 * Sunday next after the Term, save that a Term falling on a Saturday puts
 * Easter off to the Sunday after the morrow.
 */
export const PASCHAL = {
	/** The year whose Term a Paschal Letter gives outright, and that Term. */
	anchorYear: 1897,
	anchorTerm: { month: 4, day: 1 },
	step: 19,
	lastDay: { month: 4, day: 18 },
	drawnBack: 30
};

/** The Paschal Term of a year from the anchor year on, as a position in that year. */
export function paschalTerm(year: number): number {
	let term = oldIndexOf(PASCHAL.anchorTerm.month, PASCHAL.anchorTerm.day);
	for (let reckoned = PASCHAL.anchorYear; reckoned < year; reckoned += 1) {
		term += PASCHAL.step;
		if (term > oldIndexOf(PASCHAL.lastDay.month, PASCHAL.lastDay.day)) term -= PASCHAL.drawnBack;
	}
	return term;
}

/** Easter Day of the year of the game, by the Canon, as a position on the old strip. */
export function easterDay(): number {
	const term = paschalTerm(1899);
	// Sunday is 6, counting Monday as 0. A Term on a Saturday wants its Vigil, so the morrow is passed over.
	const toSunday = 6 - weekdayOf(term);
	return term + (toSunday === 0 ? 7 : toSunday === 1 ? 8 : toSunday);
}

export const TRUE_EASTER = easterDay();

/** Feasts kept on the same day every year. */
export const FIXED_FEASTS: { name: string; month: number; day: number }[] = [
	{ name: 'St Brannoc', month: 1, day: 7 },
	{ name: 'Candlemas', month: 2, day: 2 },
	{ name: 'Lady Day', month: 3, day: 25 },
	{ name: 'St Vane', month: 5, day: 27 },
	{ name: 'Midsummer', month: 6, day: 24 },
	{ name: 'Michaelmas', month: 9, day: 29 },
	{ name: 'St Osmar', month: 10, day: 6 },
	{ name: 'St Audrey', month: 10, day: 17 },
	{ name: 'All Saints', month: 11, day: 1 },
	{ name: 'Christmas', month: 12, day: 25 }
];

/** The Patron, whose feast alone has a Vigil before it and an Octave after. */
export const PATRON = 'St Osmar';

/** What the fixed Kalendar has against a day of the old strip, if anything. */
export function fixedFeast(oldIndex: number): string | undefined {
	const day = oldIndex % 365;
	const feast = FIXED_FEASTS.find((candidate) => oldIndexOf(candidate.month, candidate.day) === day);
	if (feast) return feast.name === PATRON ? `Feast of ${PATRON}` : feast.name;
	const patron = FIXED_FEASTS.find((candidate) => candidate.name === PATRON)!;
	const since = day - oldIndexOf(patron.month, patron.day);
	if (since === -1) return `Vigil of ${PATRON}`;
	if (since === 7) return `Octave Day of ${PATRON}`;
	if (since > 0 && since < 7) return `Within the Octave of ${PATRON}`;
	return undefined;
}

const ORDINALS = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th', '13th', '14th', '15th', '16th', '17th', '18th', '19th', '20th', '21st', '22nd', '23rd', '24th', '25th', '26th', '27th'];
const FERIAS = ['', 'Feria II', 'Feria III', 'Feria IV', 'Feria V', 'Feria VI'];

/** First and last days on the Kalendar tape, counted from Easter Day: Septuagesima, and the Saturday after the last Sunday after Trinity. */
export const TAPE_FIRST = -63;
export const TAPE_LAST = 56 + 27 * 7 + 6;

/** The Sunday that falls a number of weeks from Easter Day. */
function sundayName(weeks: number): string {
	if (weeks <= -7) return ['Septuagesima', 'Sexagesima', 'Quinquagesima'][weeks + 9];
	if (weeks <= -2) return `${ORDINALS[weeks + 7]} Sunday in Lent`;
	if (weeks === -1) return 'Palm Sunday';
	if (weeks === 0) return 'Easter Day';
	if (weeks <= 5) return `${ORDINALS[weeks]} Sunday after Easter`;
	if (weeks === 6) return 'Sunday after Ascension';
	if (weeks === 7) return 'Whitsunday';
	if (weeks === 8) return 'Trinity Sunday';
	return `${ORDINALS[weeks - 8]} Sunday after Trinity`;
}

export interface ChurchDay {
	/** What is printed in the cell of the tape. */
	cell: string;
	/** The day in full, as a service paper would head it. */
	full: string;
	sunday: boolean;
}

/**
 * The day of the Church's year that falls a number of days from Easter Day.
 * A weekday is a feria, numbered from the Sunday before it; the Saturday is
 * the Eve of the Sunday after.
 */
export function churchDay(fromEaster: number): ChurchDay | undefined {
	if (fromEaster < TAPE_FIRST || fromEaster > TAPE_LAST) return undefined;
	const weeks = Math.floor(fromEaster / 7);
	const day = fromEaster - weeks * 7;
	const sunday = sundayName(weeks);
	const of = (name: string): string => (/^\d/.test(name) ? `the ${name}` : name);
	if (day === 0) return { cell: sunday, full: of(sunday), sunday: true };
	const named = { [-46]: 'Ash Wednesday', [-2]: 'Good Friday', [-1]: 'Easter Eve', 39: 'Ascension Day' }[fromEaster];
	if (named) return { cell: named, full: named, sunday: false };
	if (day === 6) {
		const next = fromEaster + 1 > TAPE_LAST ? undefined : sundayName(weeks + 1);
		return next ? { cell: 'Eve', full: `Eve of ${of(next)}`, sunday: false } : { cell: 'Eve', full: 'Eve', sunday: false };
	}
	return { cell: FERIAS[day], full: `${FERIAS[day]} after ${of(sunday)}`, sunday: false };
}
