P="playwright-cli -s=owner"
r() { $P run-code "$1" 2>&1 | grep -A1 -E '^### (Result|Error)' | tail -1; }
add() { r "async page => { const d = page.locator('.dialog'); await d.locator('.playlistShareAdd select').selectOption({ label: '$1' }); const cb = d.locator('.playlistShareAdd input[type=checkbox]'); if ($2) await cb.check({ force: true }); else await cb.uncheck({ force: true }); await d.getByRole('button', { name: 'Agregar' }).click(); await d.locator('.playlistShareItem', { hasText: '$1' }).waitFor(); return await d.locator('.playlistSharesList').innerText(); }"; }
shot() { $P screenshot --filename=$1.png >/dev/null; }
chk() { python -I check.py $1; }
$P run-code --filename=open_editor.playwright.txt >/dev/null 2>&1 || true
r "async page => { await page.locator('.dialog .playlistSharesSection h3').waitFor(); return 'editor abierto'; }"
shot ec00-sin-compartir
echo "## EC-01"; add lector false; shot ec01-agregar-lector; chk Compartida
echo "## EC-02"; add editor true; shot ec02-agregar-editor; chk Compartida
echo "## EC-03"; $P run-code --filename=toggle_lector.playwright.txt 2>&1 | grep -A1 '^### Result' | tail -1; shot ec03-lector-a-edicion
$P run-code --filename=open_editor.playwright.txt 2>&1 | grep -A1 '^### Result' | tail -1; chk Compartida
echo "## EC-04"; $P run-code --filename=toggle_lector.playwright.txt 2>&1 | grep -A1 '^### Result' | tail -1; shot ec04-lector-a-lectura
$P run-code --filename=open_editor.playwright.txt 2>&1 | grep -A1 '^### Result' | tail -1; chk Compartida
echo "## EC-05"
r "async page => { const row = page.locator('.dialog .playlistShareItem', { hasText: 'editor' }); await row.getByRole('button', { name: 'Quitar acceso' }).click(); await row.locator('.playlistShareRemoveConfirmation').waitFor(); return await row.innerText(); }"; shot ec05a-confirmacion
r "async page => { await page.locator('.dialog .playlistShareItem', { hasText: 'editor' }).getByRole('button', { name: 'Cancelar' }).click(); return await page.locator('.dialog .playlistSharesList').innerText(); }"; chk Compartida
r "async page => { const row = page.locator('.dialog .playlistShareItem', { hasText: 'editor' }); await row.getByRole('button', { name: 'Quitar acceso' }).click(); await row.getByRole('button', { name: 'Sí' }).click(); await page.locator('.dialog .playlistShareItem', { hasText: 'editor' }).waitFor({ state: 'detached' }); return await page.locator('.dialog .playlistSharesList').innerText(); }"; shot ec05b-revocado; chk Compartida
echo "## EC-07"
r "async page => { await page.route(u => u.pathname.toLowerCase() === '/playlists/b9ffe15fd48d416d3759a3533e85e889', rt => rt.request().method() === 'POST' ? rt.fulfill({ status: 500, body: 'simulated' }) : rt.continue()); await page.locator('.dialog .playlistShareItem', { hasText: 'lector' }).locator('input[type=checkbox]').check({ force: true }); await page.locator('.dialog .playlistSharesSaveError').waitFor(); await page.unrouteAll(); await page.waitForTimeout(1500); return await page.locator('.dialog .playlistSharesSection').innerText(); }"; shot ec07-error-guardado; chk Compartida
echo "## EC-08"
$P run-code --filename=open_publica.playwright.txt >/dev/null 2>&1 || true
r "async page => { await page.locator('.dialog .playlistSharesSection h3').waitFor(); return 'publica abierta'; }"
add lector false; shot ec08-publica-compartida; chk Publica
