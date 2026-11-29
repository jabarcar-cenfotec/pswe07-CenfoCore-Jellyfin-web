import escapeHtml from 'escape-html';

import globalize from 'lib/globalize';

import { addShare, fetchShareCandidates, type ShareCandidate, type ShareEditorContext } from './playlistShares';

import 'elements/emby-button/emby-button';
import 'elements/emby-checkbox/emby-checkbox';
import 'elements/emby-select/emby-select';

function getFormHtml(candidates: ShareCandidate[]) {
    const options = candidates
        .map(user => `<option value="${escapeHtml(user.userId)}">${escapeHtml(user.name)}</option>`)
        .join('');

    let html = '<div class="selectContainer">';
    html += `<select is="emby-select" class="selectShareUser" label="${globalize.translate('PlaylistShareAddUser')}">${options}</select>`;
    html += '</div>';
    html += '<label class="checkboxContainer">';
    html += '<input type="checkbox" is="emby-checkbox" class="chkShareCanEdit" />';
    html += `<span>${globalize.translate('PlaylistShareCanEdit')}</span>`;
    html += '</label>';
    // type="button" so the click does not submit the playlist editor form
    html += `<button is="emby-button" type="button" class="raised btnAddShare">${globalize.translate('PlaylistShareAdd')}</button>`;

    return html;
}

/**
 * Renders the form to give a new user access to the playlist (user selector,
 * edit permission and add button) into the slot.
 * Rejects if the candidate users cannot be fetched.
 */
export async function renderAddShareForm(ctx: ShareEditorContext, slot: HTMLElement): Promise<void> {
    slot.innerHTML = '';

    const candidates = await fetchShareCandidates(ctx.api, ctx.shares, ctx.currentUserId);

    if (!candidates.length) {
        slot.innerHTML = `<div class="fieldDescription">${globalize.translate('PlaylistShareNoCandidates')}</div>`;
        return;
    }

    slot.innerHTML = getFormHtml(candidates);

    const select = slot.querySelector<HTMLSelectElement>('.selectShareUser');
    const canEdit = slot.querySelector<HTMLInputElement>('.chkShareCanEdit');
    const button = slot.querySelector<HTMLButtonElement>('.btnAddShare');
    if (!select || !canEdit || !button) return;

    button.addEventListener('click', async () => {
        const user = candidates.find(candidate => candidate.userId === select.value);
        if (!user) return;

        // Avoid a double submit; save() renders the whole section again
        button.disabled = true;
        await ctx.save(addShare(ctx.shares, user, canEdit.checked));
    });
}
