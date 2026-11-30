import type { Api } from '@jellyfin/sdk';
import { getPlaylistApi } from '@jellyfin/sdk/lib/utils/api/playlist-api';
import { getUserApi } from '@jellyfin/sdk/lib/utils/api/user-api';
import escapeHtml from 'escape-html';

import globalize from 'lib/globalize';

import { renderAddShareForm } from './playlistShareAdd';
import { renderShareRowActions } from './playlistShareRowActions';

/** A user with access to a playlist, ready to be displayed. */
export interface PlaylistShare {
    userId: string
    name: string
    canEdit: boolean
}

/** A server user who does not have access to the playlist yet. */
export interface ShareCandidate {
    userId: string
    name: string
}

/** What the share editors (add form and row actions) need to read and change the shares. */
export interface ShareEditorContext {
    api: Api
    playlistId: string
    currentUserId: string
    shares: PlaylistShare[]
    /**
     * Saves the complete list and renders the section again.
     * Never rejects: a failed save keeps the previous shares and shows an error.
     */
    save(next: PlaylistShare[]): Promise<void>
}

/**
 * Fetches the users a playlist is shared with and resolves their display names.
 * Rejects if the playlist users cannot be fetched; falls back to the user id
 * when a display name cannot be resolved.
 */
export async function fetchPlaylistShares(api: Api, playlistId: string): Promise<PlaylistShare[]> {
    const { data: permissions } = await getPlaylistApi(api).getPlaylistUsers({ playlistId });

    const shares = permissions.filter(permission => !!permission.UserId);
    if (!shares.length) return [];

    const namesById = new Map<string, string>();
    try {
        const { data: users } = await getUserApi(api).getUsers();
        users.forEach(user => {
            if (user.Id && user.Name) namesById.set(user.Id, user.Name);
        });
    } catch (err) {
        console.warn('[PlaylistShares] failed to resolve user names', err);
    }

    return shares.map(({ UserId, CanEdit }) => {
        const userId = UserId as string;
        return {
            userId,
            name: namesById.get(userId) ?? userId,
            canEdit: !!CanEdit
        };
    });
}

/** Returns a new list with the user added; a user who already has access is not added twice. */
export function addShare(shares: PlaylistShare[], user: ShareCandidate, canEdit: boolean): PlaylistShare[] {
    if (shares.some(share => share.userId === user.userId)) return [ ...shares ];
    return [ ...shares, { userId: user.userId, name: user.name, canEdit } ];
}

/** Returns a new list with the permission of the given user changed. */
export function changeSharePermission(shares: PlaylistShare[], userId: string, canEdit: boolean): PlaylistShare[] {
    return shares.map(share => (share.userId === userId ? { ...share, canEdit } : share));
}

/** Returns a new list without the given user. */
export function removeShare(shares: PlaylistShare[], userId: string): PlaylistShare[] {
    return shares.filter(share => share.userId !== userId);
}

/**
 * Replaces the playlist users with the complete given list.
 * Uses POST /Playlists/{id} because POST /Playlists/{id}/Users/{userId}
 * fails with a server error when the playlist has no users yet.
 */
export async function savePlaylistShares(api: Api, playlistId: string, shares: PlaylistShare[]): Promise<void> {
    await getPlaylistApi(api).updatePlaylist({
        playlistId,
        updatePlaylistDto: {
            Users: shares.map(share => ({ UserId: share.userId, CanEdit: share.canEdit }))
        }
    });
}

/** Fetches the server users who can still be given access, sorted by name. */
export async function fetchShareCandidates(api: Api, shares: PlaylistShare[], currentUserId: string): Promise<ShareCandidate[]> {
    const { data: users } = await getUserApi(api).getUsers();
    const excluded = new Set([ currentUserId, ...shares.map(share => share.userId) ]);

    return users
        .filter(user => !!user.Id && !!user.Name && !excluded.has(user.Id))
        .map(user => ({ userId: user.Id as string, name: user.Name as string }))
        .sort((a, b) => a.name.localeCompare(b.name));
}

function getSectionHtml(content: string) {
    let html = '';
    html += `<h3 class="sectionTitle">${globalize.translate('PlaylistSharedWith')}</h3>`;
    html += content;
    return html;
}

/** Builds the "Shared with" list for the given shares, with an empty actions slot on each row. */
export function getPlaylistSharesHtml(shares: PlaylistShare[]): string {
    if (!shares.length) {
        return getSectionHtml(`<div class="fieldDescription">${globalize.translate('PlaylistNotShared')}</div>`);
    }

    let html = '<ul class="playlistSharesList">';
    html += shares.map(share => {
        const permission = globalize.translate(share.canEdit ? 'PlaylistPermissionEdit' : 'PlaylistPermissionRead');
        return `<li class="playlistShareItem">${escapeHtml(share.name)} <span class="fieldDescription">(${permission})</span> <span class="playlistShareActions"></span></li>`;
    }).join('');
    html += '</ul>';

    return getSectionHtml(html);
}

/** Builds the section shown when the shares could not be loaded. */
export function getPlaylistSharesErrorHtml(): string {
    return getSectionHtml(`<div class="fieldDescription playlistSharesError">${globalize.translate('PlaylistSharesError')}</div>`);
}

function renderShareEditor(
    api: Api,
    playlistId: string,
    container: HTMLElement,
    currentUserId: string,
    shares: PlaylistShare[],
    saveFailed = false
) {
    let html = getPlaylistSharesHtml(shares);
    if (saveFailed) {
        html += `<div class="fieldDescription playlistSharesSaveError">${globalize.translate('PlaylistSharesSaveError')}</div>`;
    }
    html += '<div class="playlistShareAdd"></div>';
    container.innerHTML = html;

    const ctx: ShareEditorContext = {
        api,
        playlistId,
        currentUserId,
        shares,
        save: async next => {
            try {
                await savePlaylistShares(api, playlistId, next);
            } catch (err) {
                console.error('[PlaylistShares] failed to save playlist shares', err);
                renderShareEditor(api, playlistId, container, currentUserId, shares, true);
                return;
            }

            await renderPlaylistShares(api, playlistId, container, currentUserId);
        }
    };

    container.querySelectorAll<HTMLElement>('.playlistShareItem .playlistShareActions').forEach((slot, index) => {
        renderShareRowActions(ctx, shares[index], slot);
    });

    const addSlot = container.querySelector<HTMLElement>('.playlistShareAdd');
    if (addSlot) {
        renderAddShareForm(ctx, addSlot).catch(err => {
            console.error('[PlaylistShares] failed to render the add share form', err);
        });
    }
}

/**
 * Whether the current user may manage who the playlist is shared with.
 * The playlist owner is never listed among its shares, so a user who is
 * listed (even with edit permission) only sees the list.
 */
export function canManagePlaylistShares(shares: PlaylistShare[], currentUserId: string): boolean {
    return !shares.some(share => share.userId === currentUserId);
}

/**
 * Loads the playlist shares and renders them into the container. The owner
 * also gets the controls to add users and to change or remove each user;
 * a user the playlist is shared with sees the list only, or no section at all
 * when the server refuses to list the playlist users to them.
 * Never rejects: API failures render a visible error message instead,
 * so the rest of the dialog keeps working.
 */
export async function renderPlaylistShares(api: Api, playlistId: string, container: HTMLElement, currentUserId: string): Promise<void> {
    try {
        const shares = await fetchPlaylistShares(api, playlistId);
        if (canManagePlaylistShares(shares, currentUserId)) {
            renderShareEditor(api, playlistId, container, currentUserId, shares);
        } else {
            container.innerHTML = getPlaylistSharesHtml(shares);
        }
    } catch (err) {
        // The server only lists the playlist users to its owner: for anyone else
        // the section stays hidden instead of showing a misleading error.
        if ((err as { response?: { status?: number } })?.response?.status === 403) return;

        console.error('[PlaylistShares] failed to load playlist shares', err);
        container.innerHTML = getPlaylistSharesErrorHtml();
    }

    container.classList.remove('hide');
}
