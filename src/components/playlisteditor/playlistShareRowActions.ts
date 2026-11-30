import globalize from 'lib/globalize';

import { changeSharePermission, removeShare, type PlaylistShare, type ShareEditorContext } from './playlistShares';

import 'elements/emby-button/emby-button';
import 'elements/emby-checkbox/emby-checkbox';

export function renderShareRowActions(ctx: ShareEditorContext, share: PlaylistShare, slot: HTMLElement): void {
    slot.setAttribute('role', 'group');
    slot.setAttribute('aria-label', share.name);
    slot.innerHTML = `
        <label class="checkboxContainer">
            <input type="checkbox" is="emby-checkbox" />
            <span>${globalize.translate('PlaylistShareCanEdit')}</span>
        </label>
        <button is="emby-button" type="button" class="raised btnRemoveShare">${globalize.translate('PlaylistShareRemove')}</button>
        <span class="playlistShareRemoveConfirmation" hidden>
            <span>${globalize.translate('PlaylistShareRemoveConfirm')}</span>
            <button is="emby-button" type="button" class="raised btnConfirmRemoveShare">${globalize.translate('Yes')}</button>
            <button is="emby-button" type="button" class="raised btnCancelRemoveShare">${globalize.translate('ButtonCancel')}</button>
        </span>`;

    const permission = slot.querySelector<HTMLInputElement>('input');
    const remove = slot.querySelector<HTMLButtonElement>('.btnRemoveShare');
    const confirmation = slot.querySelector<HTMLElement>('.playlistShareRemoveConfirmation');
    const confirm = slot.querySelector<HTMLButtonElement>('.btnConfirmRemoveShare');
    const cancel = slot.querySelector<HTMLButtonElement>('.btnCancelRemoveShare');
    if (!permission || !remove || !confirmation || !confirm || !cancel) return;

    permission.checked = share.canEdit;
    const controls = [ permission, remove, confirm, cancel ];
    let saving = false;

    const setConfirmation = (open: boolean) => {
        confirmation.hidden = !open;
        remove.classList.toggle('hide', open);
        (open ? cancel : remove).focus();
    };

    const save = async (next: PlaylistShare[]) => {
        saving = true;
        controls.forEach(control => {
            control.disabled = true;
        });
        try {
            await ctx.save(next);
        } catch (err) {
            console.error('[PlaylistShareRowActions] unexpected save rejection', err);
        } finally {
            // The shared editor renders the authoritative state, even when a save fails.
            permission.checked = share.canEdit;
            saving = false;
            controls.forEach(control => {
                control.disabled = false;
            });
        }
    };

    permission.addEventListener('change', () => {
        if (saving || permission.checked === share.canEdit) return;
        void save(changeSharePermission(ctx.shares, share.userId, permission.checked));
    });
    remove.addEventListener('click', () => {
        if (!saving) setConfirmation(true);
    });
    cancel.addEventListener('click', () => {
        if (!saving) setConfirmation(false);
    });
    confirm.addEventListener('click', () => {
        if (saving || confirmation.hidden) return;
        void save(removeShare(ctx.shares, share.userId));
    });
}
