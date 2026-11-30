import type { Api } from '@jellyfin/sdk';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderAddShareForm } from './playlistShareAdd';
import { renderShareRowActions } from './playlistShareRowActions';
import {
    addShare,
    changeSharePermission,
    fetchPlaylistShares,
    fetchShareCandidates,
    getPlaylistSharesHtml,
    removeShare,
    renderPlaylistShares,
    savePlaylistShares,
    type PlaylistShare,
    type ShareEditorContext
} from './playlistShares';

const getPlaylistUsers = vi.fn();
const updatePlaylist = vi.fn();
const getUsers = vi.fn();

vi.mock('@jellyfin/sdk/lib/utils/api/playlist-api', () => ({
    getPlaylistApi: () => ({ getPlaylistUsers, updatePlaylist })
}));

vi.mock('@jellyfin/sdk/lib/utils/api/user-api', () => ({
    getUserApi: () => ({ getUsers })
}));

// Return the translation key so assertions do not depend on locale files
vi.mock('lib/globalize', () => ({
    default: { translate: (key: string) => key }
}));

vi.mock('./playlistShareAdd', () => ({
    renderAddShareForm: vi.fn(() => Promise.resolve())
}));

vi.mock('./playlistShareRowActions', () => ({
    renderShareRowActions: vi.fn()
}));

const api = {} as Api;

const alice: PlaylistShare = { userId: 'u1', name: 'Alice', canEdit: true };
const bob: PlaylistShare = { userId: 'u2', name: 'Bob', canEdit: false };

describe('fetchPlaylistShares', () => {
    beforeEach(() => {
        getPlaylistUsers.mockReset();
        getUsers.mockReset();
    });

    it('maps playlist users to display names and permissions', async () => {
        getPlaylistUsers.mockResolvedValue({
            data: [
                { UserId: 'u1', CanEdit: true },
                { UserId: 'u2', CanEdit: false }
            ]
        });
        getUsers.mockResolvedValue({
            data: [
                { Id: 'u1', Name: 'Alice' },
                { Id: 'u2', Name: 'Bob' }
            ]
        });

        const shares = await fetchPlaylistShares(api, 'playlist-1');

        expect(getPlaylistUsers).toHaveBeenCalledWith({ playlistId: 'playlist-1' });
        expect(shares).toEqual([
            { userId: 'u1', name: 'Alice', canEdit: true },
            { userId: 'u2', name: 'Bob', canEdit: false }
        ]);
    });

    it('falls back to the user id when the name cannot be resolved', async () => {
        getPlaylistUsers.mockResolvedValue({ data: [ { UserId: 'u3' } ] });
        getUsers.mockRejectedValue(new Error('Forbidden'));

        const shares = await fetchPlaylistShares(api, 'playlist-1');

        expect(shares).toEqual([ { userId: 'u3', name: 'u3', canEdit: false } ]);
    });

    it('rejects when the playlist users request fails', async () => {
        getPlaylistUsers.mockRejectedValue(new Error('Network error'));

        await expect(fetchPlaylistShares(api, 'playlist-1')).rejects.toThrow('Network error');
    });
});

describe('addShare', () => {
    it('appends the user with the given permission without changing the input', () => {
        const shares = [ alice ];

        const next = addShare(shares, { userId: 'u2', name: 'Bob' }, false);

        expect(next).toEqual([ alice, bob ]);
        expect(shares).toEqual([ alice ]);
    });

    it('does not add a user who already has access', () => {
        const next = addShare([ alice ], { userId: 'u1', name: 'Alice' }, false);

        expect(next).toEqual([ alice ]);
    });
});

describe('changeSharePermission', () => {
    it('changes only the permission of the given user', () => {
        const shares = [ alice, bob ];

        const next = changeSharePermission(shares, 'u2', true);

        expect(next).toEqual([ alice, { ...bob, canEdit: true } ]);
        expect(shares[1].canEdit).toBe(false);
    });

    it('leaves the list unchanged for an unknown user', () => {
        expect(changeSharePermission([ alice ], 'missing', false)).toEqual([ alice ]);
    });
});

describe('removeShare', () => {
    it('removes the given user', () => {
        expect(removeShare([ alice, bob ], 'u1')).toEqual([ bob ]);
    });

    it('leaves the list unchanged for an unknown user', () => {
        expect(removeShare([ alice ], 'missing')).toEqual([ alice ]);
    });
});

describe('savePlaylistShares', () => {
    beforeEach(() => {
        updatePlaylist.mockReset();
    });

    it('sends the complete user list with updatePlaylist', async () => {
        updatePlaylist.mockResolvedValue({});

        await savePlaylistShares(api, 'playlist-1', [ alice, bob ]);

        expect(updatePlaylist).toHaveBeenCalledWith({
            playlistId: 'playlist-1',
            updatePlaylistDto: {
                Users: [
                    { UserId: 'u1', CanEdit: true },
                    { UserId: 'u2', CanEdit: false }
                ]
            }
        });
    });

    it('sends an empty list when the last user is removed', async () => {
        updatePlaylist.mockResolvedValue({});

        await savePlaylistShares(api, 'playlist-1', []);

        expect(updatePlaylist).toHaveBeenCalledWith({
            playlistId: 'playlist-1',
            updatePlaylistDto: { Users: [] }
        });
    });

    it('rejects when the server fails', async () => {
        updatePlaylist.mockRejectedValue(new Error('Server error'));

        await expect(savePlaylistShares(api, 'playlist-1', [ alice ])).rejects.toThrow('Server error');
    });
});

describe('fetchShareCandidates', () => {
    beforeEach(() => {
        getUsers.mockReset();
    });

    it('excludes the current user and users who already have access, sorted by name', async () => {
        getUsers.mockResolvedValue({
            data: [
                { Id: 'owner', Name: 'Owner' },
                { Id: 'u1', Name: 'Alice' },
                { Id: 'u4', Name: 'Zoe' },
                { Id: 'u3', Name: 'Carol' },
                { Name: 'No id' }
            ]
        });

        const candidates = await fetchShareCandidates(api, [ alice ], 'owner');

        expect(candidates).toEqual([
            { userId: 'u3', name: 'Carol' },
            { userId: 'u4', name: 'Zoe' }
        ]);
    });

    it('rejects when the users cannot be fetched', async () => {
        getUsers.mockRejectedValue(new Error('Forbidden'));

        await expect(fetchShareCandidates(api, [], 'owner')).rejects.toThrow('Forbidden');
    });
});

describe('getPlaylistSharesHtml', () => {
    it('renders each user with its permission label', () => {
        const html = getPlaylistSharesHtml([ alice, bob ]);

        const container = document.createElement('div');
        container.innerHTML = html;
        const rows = Array.from(container.querySelectorAll('.playlistShareItem'));

        expect(container.textContent).toContain('PlaylistSharedWith');
        expect(rows).toHaveLength(2);
        expect(rows[0].textContent).toContain('Alice');
        expect(rows[0].textContent).toContain('PlaylistPermissionEdit');
        expect(rows[1].textContent).toContain('Bob');
        expect(rows[1].textContent).toContain('PlaylistPermissionRead');
    });

    it('renders the empty state when there are no shares', () => {
        const container = document.createElement('div');
        container.innerHTML = getPlaylistSharesHtml([]);

        expect(container.querySelectorAll('.playlistShareItem')).toHaveLength(0);
        expect(container.textContent).toContain('PlaylistNotShared');
    });

    it('escapes user names', () => {
        const html = getPlaylistSharesHtml([
            { userId: 'u1', name: '<img src=x onerror=alert(1)>', canEdit: false }
        ]);

        expect(html).not.toContain('<img');
        expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    });
});

describe('renderPlaylistShares', () => {
    beforeEach(() => {
        getPlaylistUsers.mockReset();
        updatePlaylist.mockReset();
        getUsers.mockReset();
        vi.mocked(renderAddShareForm).mockClear();
        vi.mocked(renderShareRowActions).mockClear();
    });

    function lastContext(): ShareEditorContext {
        return vi.mocked(renderAddShareForm).mock.lastCall?.[0] as ShareEditorContext;
    }

    it('shows the share list in the container', async () => {
        getPlaylistUsers.mockResolvedValue({ data: [ { UserId: 'u1', CanEdit: true } ] });
        getUsers.mockResolvedValue({ data: [ { Id: 'u1', Name: 'Alice' } ] });
        const container = document.createElement('div');
        container.classList.add('hide');

        await renderPlaylistShares(api, 'playlist-1', container, 'owner');

        expect(container.classList.contains('hide')).toBe(false);
        expect(container.textContent).toContain('Alice');
    });

    it('gives each row and the add slot to the share editors with the same context', async () => {
        getPlaylistUsers.mockResolvedValue({ data: [ { UserId: 'u1', CanEdit: true }, { UserId: 'u2', CanEdit: false } ] });
        getUsers.mockResolvedValue({ data: [ { Id: 'u1', Name: 'Alice' }, { Id: 'u2', Name: 'Bob' } ] });
        const container = document.createElement('div');

        await renderPlaylistShares(api, 'playlist-1', container, 'owner');

        const rowSlots = container.querySelectorAll('.playlistShareItem .playlistShareActions');
        const addSlot = container.querySelector('.playlistShareAdd');
        const ctx = lastContext();
        expect(rowSlots).toHaveLength(2);
        expect(renderAddShareForm).toHaveBeenCalledWith(ctx, addSlot);
        expect(renderShareRowActions).toHaveBeenNthCalledWith(1, ctx, alice, rowSlots[0]);
        expect(renderShareRowActions).toHaveBeenNthCalledWith(2, ctx, bob, rowSlots[1]);
        expect(ctx).toMatchObject({ api, playlistId: 'playlist-1', currentUserId: 'owner', shares: [ alice, bob ] });
    });

    it('shows the list without share controls to a user the playlist is shared with', async () => {
        getPlaylistUsers.mockResolvedValue({ data: [ { UserId: 'u1', CanEdit: true }, { UserId: 'u2', CanEdit: false } ] });
        getUsers.mockResolvedValue({ data: [ { Id: 'u1', Name: 'Alice' }, { Id: 'u2', Name: 'Bob' } ] });
        const container = document.createElement('div');
        container.classList.add('hide');

        await renderPlaylistShares(api, 'playlist-1', container, 'u1');

        expect(container.classList.contains('hide')).toBe(false);
        expect(container.textContent).toContain('Alice');
        expect(container.textContent).toContain('Bob');
        expect(container.querySelector('.playlistShareAdd')).toBeNull();
        expect(renderAddShareForm).not.toHaveBeenCalled();
        expect(renderShareRowActions).not.toHaveBeenCalled();
    });

    it('offers the add slot when the playlist is not shared', async () => {
        getPlaylistUsers.mockResolvedValue({ data: [] });
        const container = document.createElement('div');

        await renderPlaylistShares(api, 'playlist-1', container, 'owner');

        expect(container.textContent).toContain('PlaylistNotShared');
        expect(renderAddShareForm).toHaveBeenCalledWith(lastContext(), container.querySelector('.playlistShareAdd'));
    });

    it('saves the full list and renders the updated shares', async () => {
        getPlaylistUsers.mockResolvedValueOnce({ data: [ { UserId: 'u1', CanEdit: true } ] });
        getUsers.mockResolvedValue({ data: [ { Id: 'u1', Name: 'Alice' }, { Id: 'u2', Name: 'Bob' } ] });
        updatePlaylist.mockResolvedValue({});
        const container = document.createElement('div');
        await renderPlaylistShares(api, 'playlist-1', container, 'owner');

        getPlaylistUsers.mockResolvedValueOnce({ data: [ { UserId: 'u1', CanEdit: true }, { UserId: 'u2', CanEdit: false } ] });
        await lastContext().save([ alice, bob ]);

        expect(updatePlaylist).toHaveBeenCalledWith({
            playlistId: 'playlist-1',
            updatePlaylistDto: { Users: [ { UserId: 'u1', CanEdit: true }, { UserId: 'u2', CanEdit: false } ] }
        });
        expect(container.querySelectorAll('.playlistShareItem')).toHaveLength(2);
        expect(lastContext().shares).toEqual([ alice, bob ]);
    });

    it('keeps the previous shares and shows an error when saving fails', async () => {
        getPlaylistUsers.mockResolvedValue({ data: [ { UserId: 'u1', CanEdit: true } ] });
        getUsers.mockResolvedValue({ data: [ { Id: 'u1', Name: 'Alice' } ] });
        updatePlaylist.mockRejectedValue(new Error('Server error'));
        vi.spyOn(console, 'error').mockImplementation(() => { /* silence expected error */ });
        const container = document.createElement('div');
        await renderPlaylistShares(api, 'playlist-1', container, 'owner');

        await expect(lastContext().save([])).resolves.toBeUndefined();

        expect(container.querySelector('.playlistSharesSaveError')?.textContent).toContain('PlaylistSharesSaveError');
        expect(container.querySelectorAll('.playlistShareItem')).toHaveLength(1);
        expect(lastContext().shares).toEqual([ alice ]);
    });

    it('shows a visible error message when the API fails', async () => {
        getPlaylistUsers.mockRejectedValue(new Error('Network error'));
        vi.spyOn(console, 'error').mockImplementation(() => { /* silence expected error */ });
        const container = document.createElement('div');
        container.classList.add('hide');

        await expect(renderPlaylistShares(api, 'playlist-1', container, 'owner')).resolves.toBeUndefined();

        expect(container.classList.contains('hide')).toBe(false);
        expect(container.querySelector('.playlistSharesError')?.textContent).toContain('PlaylistSharesError');
        expect(container.querySelectorAll('.playlistShareItem')).toHaveLength(0);
    });

    it('keeps the section hidden when the server refuses the share list to a non-owner', async () => {
        getPlaylistUsers.mockRejectedValue(Object.assign(new Error('Forbidden'), { response: { status: 403 } }));
        const container = document.createElement('div');
        container.classList.add('hide');

        await expect(renderPlaylistShares(api, 'playlist-1', container, 'u1')).resolves.toBeUndefined();

        expect(container.classList.contains('hide')).toBe(true);
        expect(container.querySelector('.playlistSharesError')).toBeNull();
        expect(renderAddShareForm).not.toHaveBeenCalled();
    });
});
