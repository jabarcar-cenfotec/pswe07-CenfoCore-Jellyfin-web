import type { ShareEditorContext } from './playlistShares';

/**
 * Renders the form to give a new user access to the playlist (user selector,
 * edit permission and add button) into the slot.
 * Implemented in issue #10; until then it leaves the slot empty.
 */
export function renderAddShareForm(ctx: ShareEditorContext, slot: HTMLElement): Promise<void> {
    slot.innerHTML = '';
    return Promise.resolve();
}
