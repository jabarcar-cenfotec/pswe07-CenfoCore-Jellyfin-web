async page => {
  const row = page.locator('.dialog .playlistShareItem', { hasText: 'lector' });
  const cb = row.locator('input[type=checkbox]');
  const before = await cb.isChecked();
  if (before) await cb.uncheck({ force: true }); else await cb.check({ force: true });
  await page.locator('.dialog .playlistShareItem', { hasText: before ? 'lector (Lectura)' : 'lector (Edición)' }).waitFor();
  return await page.locator('.dialog .playlistSharesList').innerText();
}
