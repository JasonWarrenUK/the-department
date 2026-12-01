/**
 * Whether the in-game dev tools are offered. Everything that shows them (the
 * link in the settings menu, the page at /dev) asks here and nowhere else, so
 * that locking them behind a flag later is a change to this one function.
 */
export function devToolsOpen(): boolean {
	return true;
}
