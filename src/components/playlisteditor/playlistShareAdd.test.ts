import type { Api } from '@jellyfin/sdk';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderAddShareForm } from './playlistShareAdd';
import { fetchShareCandidates, type PlaylistShare, type ShareEditorContext } from './playlistShares';

// Keep the real pure functions and replace only the network call
vi.mock('./playlistShares', async importOriginal => ({
    ...await importOriginal<typeof import('./playlistShares')>(),
    fetchShareCandidates: vi.fn()
}));

// Return the translation key so assertions do not depend on locale files
vi.mock('lib/globalize', () => ({
    default: { translate: (key: string) => key }
}));

vi.mock('elements/emby-button/emby-button', () => ({}));
vi.mock('elements/emby-checkbox/emby-checkbox', () => ({}));
vi.mock('elements/emby-select/emby-select', () => ({}));

const alice: PlaylistShare = { userId: 'u1', name: 'Alice', canEdit: true };
const candidates = [
    { userId: 'u2', name: 'Bob' },
    { userId: 'u3', name: 'Carol' }
];

const save = vi.fn<ShareEditorContext['save']>();
const ctx: ShareEditorContext = {
    api: {} as Api,
    playlistId: 'playlist-1',
    currentUserId: 'owner',
    shares: [ alice ],
    save
};

async function renderForm() {
    const slot = document.createElement('div');
    await renderAddShareForm(ctx, slot);
    return slot;
}

describe('renderAddShareForm', () => {
    beforeEach(() => {
        save.mockReset();
        save.mockResolvedValue();
        vi.mocked(fetchShareCandidates).mockReset();
        vi.mocked(fetchShareCandidates).mockResolvedValue(candidates);
    });

    it('renders a selector with the candidates', async () => {
        const slot = await renderForm();

        expect(fetchShareCandidates).toHaveBeenCalledWith(ctx.api, ctx.shares, 'owner');
        const names = Array.from(slot.querySelectorAll('option'), option => option.textContent);
        expect(names).toEqual([ 'Bob', 'Carol' ]);
    });

    it('shows a message when there are no candidates', async () => {
        vi.mocked(fetchShareCandidates).mockResolvedValue([]);

        const slot = await renderForm();

        expect(slot.textContent).toContain('PlaylistShareNoCandidates');
        expect(slot.querySelector('select')).toBeNull();
        expect(slot.querySelector('button')).toBeNull();
    });

    it.each([
        { permission: 'read', canEdit: false },
        { permission: 'edit', canEdit: true }
    ])('saves the selected user with $permission permission', async ({ canEdit }) => {
        const slot = await renderForm();
        slot.querySelector<HTMLSelectElement>('select')!.value = 'u3';
        slot.querySelector<HTMLInputElement>('input[type="checkbox"]')!.checked = canEdit;

        slot.querySelector<HTMLButtonElement>('button')!.click();

        expect(save).toHaveBeenCalledWith([ alice, { userId: 'u3', name: 'Carol', canEdit } ]);
    });

    it('disables the button to avoid saving twice', async () => {
        const slot = await renderForm();
        const button = slot.querySelector<HTMLButtonElement>('button')!;

        button.click();
        button.click();

        expect(button.disabled).toBe(true);
        expect(save).toHaveBeenCalledTimes(1);
    });

    it('escapes HTML in user names', async () => {
        const name = '<img src=x onerror=alert(1)>';
        vi.mocked(fetchShareCandidates).mockResolvedValue([ { userId: 'u4', name } ]);

        const slot = await renderForm();

        expect(slot.querySelector('img')).toBeNull();
        expect(slot.querySelector('option')?.textContent).toBe(name);
    });
});
