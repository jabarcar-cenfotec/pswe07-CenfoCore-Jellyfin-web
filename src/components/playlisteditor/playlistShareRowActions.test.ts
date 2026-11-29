import type { Api } from '@jellyfin/sdk';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderShareRowActions } from './playlistShareRowActions';
import type { PlaylistShare, ShareEditorContext } from './playlistShares';

vi.mock('lib/globalize', () => ({
    default: { translate: (key: string) => key }
}));

vi.mock('elements/emby-button/emby-button', () => ({}));
vi.mock('elements/emby-checkbox/emby-checkbox', () => ({}));
vi.mock('elements/emby-select/emby-select', () => ({}));

const bob: PlaylistShare = { userId: 'u2', name: 'Bob', canEdit: true };

function renderRow(canEdit = false) {
    const share: PlaylistShare = { userId: 'u1', name: 'Alice', canEdit };
    const save = vi.fn<ShareEditorContext['save']>().mockResolvedValue(undefined);
    const ctx: ShareEditorContext = {
        api: {} as Api,
        playlistId: 'playlist-1',
        currentUserId: 'owner',
        shares: [ share, bob ],
        save
    };
    const section = document.createElement('div');
    const slot = document.createElement('span');
    section.appendChild(slot);
    document.body.appendChild(section);
    renderShareRowActions(ctx, share, slot);

    return {
        ctx,
        save,
        section,
        share,
        permission: slot.querySelector<HTMLInputElement>('input')!,
        remove: slot.querySelector<HTMLButtonElement>('.btnRemoveShare')!,
        confirmation: slot.querySelector<HTMLElement>('.playlistShareRemoveConfirmation')!,
        confirm: slot.querySelector<HTMLButtonElement>('.btnConfirmRemoveShare')!,
        cancel: slot.querySelector<HTMLButtonElement>('.btnCancelRemoveShare')!
    };
}

describe('renderShareRowActions', () => {
    afterEach(() => {
        document.body.innerHTML = '';
    });

    it.each([ false, true ])('renders the current permission (canEdit: %s)', canEdit => {
        const { permission } = renderRow(canEdit);

        expect(permission.checked).toBe(canEdit);
        expect(permission.labels?.[0].textContent).toContain('PlaylistShareCanEdit');
    });

    it.each([ false, true ])('toggles canEdit from %s and sends the complete list', canEdit => {
        const { ctx, permission, save, share } = renderRow(canEdit);

        permission.click();

        expect(save).toHaveBeenCalledExactlyOnceWith([ { ...share, canEdit: !canEdit }, bob ]);
        expect(ctx.shares[0].canEdit).toBe(canEdit);
    });

    it('skips saving when the permission is unchanged', () => {
        const { permission, save } = renderRow();

        permission.dispatchEvent(new Event('change'));

        expect(save).not.toHaveBeenCalled();
    });

    it('asks for confirmation before revoking access', () => {
        const { remove, confirmation, confirm, save } = renderRow();

        expect(confirmation.hidden).toBe(true);
        confirm.click();
        remove.click();

        expect(confirmation.hidden).toBe(false);
        expect(confirmation.textContent).toContain('PlaylistShareRemoveConfirm');
        expect(save).not.toHaveBeenCalled();
    });

    it('removes only the selected user when confirmed', () => {
        const { remove, confirm, save } = renderRow();

        remove.click();
        confirm.click();

        expect(save).toHaveBeenCalledExactlyOnceWith([ bob ]);
    });

    it('cancels revocation without writing or changing the current permission', () => {
        const { permission, remove, confirmation, cancel, save } = renderRow(true);

        remove.click();
        cancel.click();

        expect(confirmation.hidden).toBe(true);
        expect(remove.classList.contains('hide')).toBe(false);
        expect(permission.checked).toBe(true);
        expect(save).not.toHaveBeenCalled();
    });

    it('disables all the row controls while a save is pending and prevents duplicate operations', async () => {
        const { permission, remove, confirm, cancel, save } = renderRow();
        let finishSave: () => void = () => undefined;
        const pendingSave = new Promise<void>(resolve => {
            finishSave = resolve;
        });
        save.mockReturnValue(pendingSave);

        remove.click();
        confirm.click();
        confirm.click();
        permission.dispatchEvent(new Event('change'));
        cancel.click();

        const controls = [ permission, remove, confirm, cancel ];
        expect(controls.every(control => control.disabled)).toBe(true);
        expect(save).toHaveBeenCalledTimes(1);

        finishSave();
        await pendingSave;
        expect(controls.every(control => !control.disabled)).toBe(true);
    });

    it('leaves the replacement row usable when the shared editor handles a failed save', async () => {
        const { ctx, section, share, permission, save } = renderRow();
        const replacement = document.createElement('span');
        save.mockImplementationOnce(() => {
            // A handled failure resolves after rendering the previous state again.
            section.innerHTML = '';
            section.appendChild(replacement);
            renderShareRowActions(ctx, share, replacement);
            return Promise.resolve();
        });

        permission.click();
        await save.mock.results[0].value;

        const restoredPermission = replacement.querySelector<HTMLInputElement>('input')!;
        expect(restoredPermission.checked).toBe(false);
        expect(restoredPermission.disabled).toBe(false);
        restoredPermission.click();
        expect(save).toHaveBeenCalledTimes(2);
    });
});
