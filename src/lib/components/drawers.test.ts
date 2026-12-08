import { describe, expect, it } from 'vitest';
import { opened, remember, type Toggled } from './drawers';

describe('the drawers of the Filing Cabinet', () => {
	it('stand as their default until the player moves one', () => {
		const toggled: Toggled = {};
		expect(opened(toggled, 'finding:one', true, false)).toBe(true);
		expect(opened(toggled, 'drawer:shelf', false, false)).toBe(false);
	});

	it('record nothing for the toggle fired when a drawer is first drawn', () => {
		const toggled: Toggled = {};
		remember(toggled, 'finding:one', true, true, false);
		remember(toggled, 'drawer:shelf', false, false, false);
		expect(toggled).toEqual({});
	});

	it('close the drawer of a Finding just countersigned, its default having changed', () => {
		const toggled: Toggled = {};
		// Drawn open as the current Finding.
		remember(toggled, 'finding:one', true, true, false);
		expect(opened(toggled, 'finding:one', true, false)).toBe(true);
		// Countersigned: the default is now closed, and the toggle that follows records nothing.
		expect(opened(toggled, 'finding:one', false, false)).toBe(false);
		remember(toggled, 'finding:one', false, false, false);
		expect(toggled).toEqual({});
	});

	it('keep a drawer as the player left it, and forget it once it is back at its default', () => {
		const toggled: Toggled = {};
		remember(toggled, 'finding:one', true, false, false);
		expect(toggled).toEqual({ 'finding:one': false });
		expect(opened(toggled, 'finding:one', true, false)).toBe(false);
		remember(toggled, 'finding:one', true, true, false);
		expect(toggled).toEqual({});
		expect(opened(toggled, 'finding:one', true, false)).toBe(true);
	});

	it('drop a choice that a changed default has caught up with', () => {
		const toggled: Toggled = {};
		// Closed by hand while current, then countersigned: closed is now the default.
		remember(toggled, 'finding:one', true, false, false);
		remember(toggled, 'finding:one', false, false, false);
		expect(toggled).toEqual({});
	});

	it('open every drawer during a search and record none of it', () => {
		const toggled: Toggled = { 'finding:one': false };
		expect(opened(toggled, 'finding:one', true, true)).toBe(true);
		expect(opened(toggled, 'drawer:shelf', false, true)).toBe(true);
		remember(toggled, 'finding:one', true, true, true);
		remember(toggled, 'drawer:shelf', false, true, true);
		expect(toggled).toEqual({ 'finding:one': false });
		// The search cleared, the player's choice stands again.
		expect(opened(toggled, 'finding:one', true, false)).toBe(false);
	});
});
