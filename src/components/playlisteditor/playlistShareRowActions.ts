import type { PlaylistShare, ShareEditorContext } from './playlistShares';

/**
 * Renders the controls to change the permission of one user and to remove
 * them from the playlist into the row slot.
 * Implemented in issue #11; until then it leaves the slot empty.
 */
export function renderShareRowActions(ctx: ShareEditorContext, share: PlaylistShare, slot: HTMLElement): void {
    slot.innerHTML = '';
}
