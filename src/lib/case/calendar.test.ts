import { describe, expect, it } from 'vitest';
import { DOCUMENTS, SECTIONS } from './content';
import { FIXED_FEASTS, PASCHAL, TAPE_FIRST, TAPE_LAST, TRUE_EASTER, churchDay, dayName, easterDay, fixedFeast, formatDateLong, oldIndexOf, paschalTerm, toOldCalendar, weekdayOf, TRUE_OFFSET } from './calendar';

describe('the two calendars', () => {
	it('agrees with the three days printed in the Concordance', () => {
		expect(toOldCalendar({ month: 8, day: 1 })).toEqual({ weekday: 'Saturday', day: 3, month: 'September' });
		expect(toOldCalendar({ month: 9, day: 1 })).toEqual({ weekday: 'Monday', day: 3, month: 'October' });
		expect(toOldCalendar({ month: 10, day: 1 })).toEqual({ weekday: 'Wednesday', day: 2, month: 'November' });
	});

	it('agrees with every old-style date the papers rely on', () => {
		expect(toOldCalendar({ month: 9, day: 2 })).toEqual({ weekday: 'Tuesday', day: 4, month: 'October' });
		expect(toOldCalendar({ month: 9, day: 5 })).toEqual({ weekday: 'Friday', day: 7, month: 'October' });
		expect(toOldCalendar({ month: 9, day: 6 })).toEqual({ weekday: 'Saturday', day: 8, month: 'October' });
		expect(toOldCalendar({ month: 9, day: 8 })).toEqual({ weekday: 'Monday', day: 10, month: 'October' });
		expect(toOldCalendar({ month: 9, day: 11 })).toEqual({ weekday: 'Thursday', day: 13, month: 'October' });
		expect(toOldCalendar({ month: 9, day: 14 })).toEqual({ weekday: 'Sunday', day: 16, month: 'October' });
		expect(toOldCalendar({ month: 9, day: 16 })).toEqual({ weekday: 'Tuesday', day: 18, month: 'October' });
	});

	it('names the days of the ten-day', () => {
		expect(dayName({ month: 9, day: 14 })).toBe('Kilnday');
		expect(dayName({ month: 9, day: 12 })).toBe('Inkday');
		expect(dayName({ month: 9, day: 18 })).toBe('Bellday');
		expect(dayName({ month: 9, day: 30 })).toBe('Idle');
		expect(formatDateLong({ month: 9, day: 21 })).toBe('21 Tallow, Lampday');
	});
});

describe("the Church's year", () => {
	it('finds the Term of each year from the last, drawing it back when it would pass the 18th of April', () => {
		expect(paschalTerm(PASCHAL.anchorYear)).toBe(oldIndexOf(4, 1));
		expect(paschalTerm(1898)).toBe(oldIndexOf(3, 21));
		expect(paschalTerm(1899)).toBe(oldIndexOf(4, 9));
	});

	it('puts Easter off a week when the Term falls on a Saturday', () => {
		expect(weekdayOf(paschalTerm(1899))).toBe(5);
		expect(easterDay()).toBe(oldIndexOf(4, 17));
		expect(weekdayOf(TRUE_EASTER)).toBe(6);
	});

	it('names every day on the tape, Sundays on Sundays', () => {
		for (let day = TAPE_FIRST; day <= TAPE_LAST; day += 1) {
			const named = churchDay(day);
			expect(named, String(day)).toBeDefined();
			expect(named!.sunday).toBe(weekdayOf(TRUE_EASTER + day) === 6);
		}
		expect(churchDay(TAPE_FIRST - 1)).toBeUndefined();
		expect(churchDay(0)!.full).toBe('Easter Day');
		expect(churchDay(56)!.full).toBe('Trinity Sunday');
		expect(churchDay(56 + 16 * 7 + 2)!.full).toBe('Feria III after the 16th Sunday after Trinity');
		expect(churchDay(56 + 16 * 7 + 6)!.full).toBe('Eve of the 17th Sunday after Trinity');
	});

	it('keeps the Patron with a Vigil and an Octave, and no other feast', () => {
		expect(fixedFeast(oldIndexOf(10, 5))).toBe('Vigil of St Osmar');
		expect(fixedFeast(oldIndexOf(10, 6))).toBe('Feast of St Osmar');
		expect(fixedFeast(oldIndexOf(10, 8))).toBe('Within the Octave of St Osmar');
		expect(fixedFeast(oldIndexOf(10, 13))).toBe('Octave Day of St Osmar');
		expect(fixedFeast(oldIndexOf(10, 14))).toBeUndefined();
		expect(fixedFeast(oldIndexOf(9, 29))).toBe('Michaelmas');
		expect(fixedFeast(oldIndexOf(9, 28))).toBeUndefined();
	});

	it('agrees with every Church date the documents rely on', () => {
		const body = (id: string): string => DOCUMENTS.find((document) => document.id === id)!.body;
		// The day the last Finding asks for, as the paper from the chapel bench heads it.
		const opened = SECTIONS.flatMap((section) => section.blanks).find((blank) => blank.id === 's7-date')!.answer as { month: number; day: number };
		const old = (opened.month - 1) * 30 + opened.day - 1 + TRUE_OFFSET;
		expect(body('gribble-statement')).toContain(churchDay(old - TRUE_EASTER)!.full);
		// No document gives a numbered Sunday of 1899 beside its date, which would find Easter without the Canon.
		const anchored = DOCUMENTS.filter((document) => /Sunday after Trinity/.test(document.body) && /\b\d+(st|nd|rd|th) (of )?(June|July|August|September|October|November)/.test(document.body));
		expect(anchored.map((document) => document.id)).toEqual([]);
		expect(body('post-verger')).toContain(fixedFeast(oldIndexOf(10, 8))!);
		// The Paschal Letter of 1897, the year from which the Term is carried: 1 January 1897 was a Thursday.
		const weekday1897 = (index: number): number => (3 + index) % 7;
		const term = oldIndexOf(PASCHAL.anchorTerm.month, PASCHAL.anchorTerm.day);
		expect(body('paschal-letter')).toContain('the 1st of April');
		expect(weekday1897(term)).not.toBe(5);
		const easter = term + (6 - weekday1897(term) || 7);
		expect(easter).toBe(oldIndexOf(4, 5));
		expect(body('paschal-letter')).toContain('Easter Day is therefore to be kept upon the 5th of April');
		expect([easter - 46, easter + 39, easter + 49, easter + 56]).toEqual([oldIndexOf(2, 18), oldIndexOf(5, 14), oldIndexOf(5, 24), oldIndexOf(5, 31)]);
		for (const feast of FIXED_FEASTS) expect(body('kalendar'), feast.name).toContain(feast.name);
	});
});
