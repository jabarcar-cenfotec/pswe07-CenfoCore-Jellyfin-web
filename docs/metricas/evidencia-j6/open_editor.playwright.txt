async page => {
  await page.goto('http://localhost:8080/#/details?id=b9ffe15fd48d416d3759a3533e85e889&serverId=355452f113cf4cbb99bfe9313ea8c8d8');
  await page.reload();
  await page.getByRole('button', { name: 'Más' }).first().click();
  await page.getByRole('button', { name: 'Editar' }).click();
  await page.locator('.dialog .playlistShareItem').first().waitFor();
  return await page.locator('.dialog .playlistSharesList').innerText();
}
