/** Drawers and groups the player has opened or closed by hand, by key. The rest stand as their default. */
export type Toggled = Record<string, boolean>;

/**
 * Whether a drawer stands open. While a search is under way every drawer is
 * open, so that no match is hidden; otherwise the player's own choice stands,
 * and where they have made none, the default.
 */
export function opened(toggled: Toggled, key: string, byDefault: boolean, searching: boolean): boolean {
	return searching || (toggled[key] ?? byDefault);
}

/**
 * Records a drawer's toggle. Only a departure from the default is kept: the
 * toggle fired when a drawer is first drawn, or when its default changes,
 * records nothing, so a drawer whose default changes later follows it. Nothing
 * is recorded while a search holds every drawer open.
 */
export function remember(toggled: Toggled, key: string, byDefault: boolean, open: boolean, searching: boolean): void {
	if (searching) return;
	if (open === byDefault) delete toggled[key];
	else toggled[key] = open;
}
