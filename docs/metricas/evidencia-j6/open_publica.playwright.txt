async page => {
  await page.goto('http://localhost:8080/#/details?id=d594b5ca9efd8193724dbf0696c5d320&serverId=355452f113cf4cbb99bfe9313ea8c8d8');
  await page.reload();
  await page.getByRole('button', { name: 'Más' }).first().click();
  await page.getByRole('button', { name: 'Editar' }).click();
  await page.locator('.dialog .playlistSharesSection h3').first().waitFor();
  return await page.locator('.dialog .playlistSharesList').innerText();
}
