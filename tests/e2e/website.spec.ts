import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const MOCK = 'http://127.0.0.1:54331'; const SLK = '/fahrzeuge/mercedes-benz-slk-200-2016-b2e1d4c3';
const state = async () => (await fetch(`${MOCK}/__state`)).json() as Promise<{ inquiries: Record<string, unknown>[]; events: Record<string, string>[]; uploads: { path: string; bytes: number; type: string }[] }>;
let ip = 0;
// Die Ansicht hängt an der Uhrzeit. Für gleiche Ergebnisse zu jeder Tageszeit wird sie festgelegt.
const ansicht = (z: string) => { if (!sessionStorage.getItem('ansicht')) sessionStorage.setItem('ansicht', z); };
test.beforeEach(async ({ context }, info) => { if (!info.title.startsWith('Uhrzeit')) await context.addInitScript(ansicht, info.title.endsWith('(Nacht)') ? 'nacht' : 'tag'); await context.setExtraHTTPHeaders({ 'x-real-ip': `10.${info.parallelIndex}.${info.project.name === 'mobil' ? 1 : 2}.${++ip}` }); });
const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

for (const zeit of ['Tag', 'Nacht']) for (const path of ['/', '/fahrzeuge', '/fahrzeuge?marke=Audi', SLK, '/fahrzeugankauf', '/service', '/kontakt', '/haeufige-fragen', '/merkliste', '/galerie', '/impressum', '/datenschutz', '/agb', '/admin/login'])
  test(`WCAG-Prüfung, Konsole und Breite: ${path} (${zeit})`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(path, { waitUntil: 'networkidle' }); if (!path.startsWith('/admin')) await expect(page.locator('html')).toHaveAttribute('data-zeit', zeit.toLowerCase());
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    await noOverflow(page); expect(errors).toEqual([]);
    expect(await page.locator('h1').count()).toBe(1);
  });

test('320 px Breite (400 % Zoom) ohne seitliches Scrollen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const p of ['/', '/fahrzeuge', SLK, '/fahrzeugankauf', '/kontakt']) { await page.goto(p); await noOverflow(page); }
});

test('Suche auf der Startseite führt zu passenden Fahrzeugen', async ({ page }) => {
  await page.goto('/'); await page.getByRole('searchbox').fill('Diesel unter 10.000 Euro'); await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/\/fahrzeuge\?q=Diesel/); await expect(page.getByText('1 Fahrzeug', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'BMW 320d' })).toBeVisible();
  await page.getByRole('link', { name: /Diesel entfernen/ }).click(); await expect(page.getByText('4 Fahrzeuge', { exact: true }).first()).toBeVisible();
});

test('Filter stehen in der URL und überstehen Neuladen und Zurück', async ({ page, isMobile }) => {
  await page.goto('/fahrzeuge'); if (isMobile) await page.getByRole('button', { name: 'Filter', exact: true }).click();
  await page.getByLabel('Marke', { exact: true }).selectOption('BMW');
  if (isMobile) { await page.getByLabel('Preis bis').selectOption('15000'); await page.getByRole('button', { name: 'Fahrzeuge anzeigen' }).click(); await expect(page.locator('#filter')).toBeHidden(); await expect(page).toHaveURL(/preis_bis=15000/); }
  await expect(page).toHaveURL(/marke=BMW/);
  await page.reload(); await expect(page.locator('.karte h3')).toHaveText([/BMW/, /BMW/, /BMW/]);
  await page.locator('.karte-link').first().click(); await expect(page).toHaveURL(/\/fahrzeuge\/bmw/); await page.goBack(); await expect(page).toHaveURL(/marke=BMW/);
});

test('Probefahrt anfragen: Anfrage kommt mit Fahrzeug an', async ({ page }, info) => {
  const name = `Test ${info.project.name}`; await page.goto(SLK);
  await page.getByRole('link', { name: isBar(info.project.name) ? 'Anfragen' : 'Probefahrt anfragen' }).click();
  await page.getByLabel('Name').fill(name); await page.getByLabel('Telefon oder E-Mail').fill('hallo'); await page.getByRole('button', { name: 'Anfrage senden' }).click();
  await expect(page.getByText('Bitte eine gültige Telefonnummer oder E-Mail-Adresse angeben')).toBeVisible(); await expect(page.getByLabel('Telefon oder E-Mail')).toBeFocused();
  await page.getByLabel('Telefon oder E-Mail').fill('0151 0000000'); await page.getByLabel('Wunschtermin').fill('Samstag'); await page.getByRole('button', { name: 'Anfrage senden' }).click();
  await expect(page.getByRole('heading', { name: 'Ihre Anfrage ist bei uns.' })).toBeVisible();
  const row = (await state()).inquiries.find((i) => i.name === name)!; expect(row).toMatchObject({ phone: '0151 0000000', kind: 'probefahrt', status: 'new' }); expect(row.car_interest).toContain('SLK 200'); expect(row.message).toContain('Samstag');
});
const isBar = (p: string) => p === 'mobil';

test('Auto verkaufen: Startseite übernimmt Angaben, Foto wird verkleinert hochgeladen', async ({ page }, info) => {
  await page.goto('/'); await page.getByLabel('Marke').fill('Opel'); await page.getByLabel('Modell').fill('Astra'); await page.getByLabel('Kilometerstand').fill('95.000'); await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByLabel('Marke')).toHaveValue('Opel'); await expect(page.getByLabel('Kilometerstand')).toHaveValue('95.000');
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 3000; c.height = 2000; c.getContext('2d')!.fillRect(0, 0, 3000, 2000); return c.toDataURL('image/png').split(',')[1]; });
  await page.locator('input[type=file]').setInputFiles([{ name: 'auto.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }, { name: 'kaputt.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('kein bild') }]);
  await expect(page.getByAltText('Ihr Foto 1')).toBeVisible(); await expect(page.getByText(/Nicht lesbar: kaputt.jpg/)).toBeVisible();
  expect(await page.getByAltText('Ihr Foto 1').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1600);
  await page.getByLabel('Name').fill(`Ankauf ${info.project.name}`); await page.getByLabel('Telefon oder E-Mail').fill('test@example.org'); await page.getByRole('button', { name: 'Auto anbieten' }).click();
  await expect(page.getByRole('heading', { name: 'Ihre Anfrage ist bei uns.' })).toBeVisible();
  const s = await state(); const row = s.inquiries.find((i) => i.name === `Ankauf ${info.project.name}`)!; expect(row.message).toContain('Opel Astra'); expect(s.uploads.some((u) => u.path.includes(String(row.id)) && u.type === 'image/jpeg' && u.bytes > 0)).toBe(true);
});

test('Fällt das Speichern aus, gibt es keinen vorgetäuschten Erfolg', async ({ page }) => {
  await page.goto('/kontakt'); await page.route('**/api/anfrage', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Ihre Anfrage konnte gerade nicht gespeichert werden."}' }));
  await page.getByLabel('Name').fill('Test'); await page.getByLabel('Telefon oder E-Mail').fill('test@example.org'); await page.getByLabel('Nachricht', { exact: true }).fill('Hallo'); await page.getByRole('button', { name: 'Anfrage senden' }).click();
  await expect(page.locator('form').getByText('nicht gespeichert')).toBeVisible(); await expect(page.getByRole('link', { name: 'WhatsApp öffnen' })).toBeVisible(); await expect(page.getByLabel('Name')).toHaveValue('Test');
});

test('Merkliste: merken, vergleichen, entfernen; alte Schlüssel werden übernommen', async ({ page }) => {
  await page.goto('/kontakt'); await page.evaluate(() => { localStorage.setItem('favorites', '["c3d2e5b4-0000"]'); });
  await page.goto('/fahrzeuge'); await page.getByRole('button', { name: 'Mercedes-Benz SLK 200 merken' }).click();
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: /Merkliste/ }).click(); await expect(page.getByRole('columnheader')).toHaveCount(2);
  await page.getByRole('button', { name: 'Mercedes-Benz SLK 200 entfernen' }).click(); await expect(page.getByRole('columnheader')).toHaveCount(1);
});

test('Galerie: Pfeile, Vollbild, Escape', async ({ page }) => {
  await page.goto(SLK); await page.getByRole('button', { name: 'Nächstes Foto' }).first().click(); await expect(page.locator('.galerie-zahl')).toHaveText('2 / 6');
  await page.getByRole('button', { name: /Foto 2 von 6 groß ansehen/ }).click(); await expect(page.getByRole('dialog')).toBeVisible(); await page.keyboard.press('ArrowRight'); await expect(page.locator('.vollbild-leiste span')).toHaveText('3 / 6');
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toBeHidden();
});

test('Mobiles Menü öffnet, navigiert und schließt', async ({ page, isMobile }) => {
  test.skip(!isMobile); await page.goto('/'); await page.getByRole('button', { name: 'Menü öffnen' }).click(); await page.locator('#menue').getByRole('link', { name: 'Häufige Fragen' }).click();
  await expect(page).toHaveURL('/haeufige-fragen'); await expect(page.locator('#menue')).toBeHidden();
});

test.describe('ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('Suche, Filter und Anfrage funktionieren', async ({ page }) => {
    await page.goto('/fahrzeuge'); await page.getByRole('searchbox').fill('Toyota'); await page.getByRole('button', { name: 'Suchen' }).click(); await expect(page.locator('.karte h3')).toHaveText(['Toyota FJ Cruiser']);
    await page.goto('/kontakt'); await page.getByLabel('Name').fill('Ohne JS'); await page.getByLabel('Telefon oder E-Mail').fill('test@example.org'); await page.getByLabel('Nachricht', { exact: true }).fill('Hallo'); await page.getByRole('button', { name: 'Anfrage senden' }).click(); await expect(page).toHaveURL('/kontakt/gesendet');
  });
});

test('Ereigniszählung enthält nur Name, Fahrzeug und Herkunft; keine Cookies', async ({ page, context }) => {
  await page.goto(`${SLK}?utm_source=instagram&utm_campaign=test`); await page.waitForLoadState('networkidle');
  expect((await state()).events).toContainEqual({ p_name: 'fahrzeug', p_car: 'b2e1d4c3', p_source: 'instagram test' }); expect(await context.cookies()).toEqual([]);
});
test('Keine Verbindungen zu fremden Servern', async ({ page }) => {
  const hosts = new Set<string>(); page.on('request', (r) => { const u = new URL(r.url()); if (u.protocol.startsWith('http')) hosts.add(u.host); });
  for (const p of ['/', '/fahrzeuge', SLK, '/kontakt']) await page.goto(p, { waitUntil: 'networkidle' }); expect([...hosts]).toEqual(['localhost:3200']);
});

test('Verwaltung: Schutz, Anmeldung, Anfrage bearbeiten, Auswertung', async ({ page, isMobile }) => {
  test.skip(isMobile); await page.goto('/admin'); await expect(page).toHaveURL('/admin/login');
  await fetch(`${MOCK}/rest/v1/inquiries`, { method: 'POST', body: JSON.stringify({ name: 'Admin-Test', phone: '0151 1234567', subject: 'Probefahrt', message: 'Text', photos: [], outcome: null }) });
  await page.locator('input[type=email]').fill('fremd@example.org'); await page.locator('input[type=password]').fill('test-passwort'); await page.locator('button[type=submit]').click();
  await expect(page.getByText('nicht freigegeben')).toBeVisible(); await expect(page).toHaveURL('/admin/login');
  await page.locator('input[type=email]').fill('test@example.org'); await page.locator('input[type=password]').fill('test-passwort'); await page.locator('button[type=submit]').click();
  await expect(page).toHaveURL('/admin'); await expect(page.getByText('BMW 320i Coupé').first()).toBeVisible(); await page.getByRole('button', { name: 'Anfragen' }).click(); await page.getByText('Admin-Test').click();
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/491511234567'); await page.getByLabel('Was ist daraus geworden?').selectOption('termin');
  await expect.poll(async () => (await state()).inquiries.find((i) => i.name === 'Admin-Test')?.outcome).toBe('termin');
  await page.getByRole('button', { name: 'Auswertung' }).click(); await expect(page.getByRole('heading', { name: 'Ergebnis der Anfragen' })).toBeVisible();
});

test('Bühne: wechselt per Klick, hält auf Wunsch an und läuft bei „Bewegung reduzieren“ nicht von allein', async ({ page }) => {
  await page.goto('/'); const pick = page.getByRole('list', { name: 'Fahrzeug auswählen' }).getByRole('button'); const sign = page.locator('.buehne-schild');
  const link = sign.getByRole('link', { name: 'Dieses Auto ansehen' }); const first = await link.getAttribute('href'); await pick.nth(1).click(); await expect(pick.nth(1)).toHaveAttribute('aria-pressed', 'true'); await expect(link).not.toHaveAttribute('href', first!);
  // Die Ziffernrolle zeigt nebeneinander genau so viele Zeichen wie der echte Preis.
  const price = (await sign.locator('.unsichtbar').textContent())!; const parts = await sign.locator('.rolle > *').evaluateAll((l) => l.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.top, r.width])); expect(parts).toHaveLength(price.length);
  expect(parts.every(([x, y, w], i) => w > 0 && y === parts[0][1] && (i === 0 || x > parts[i - 1][0]))).toBe(true);
  await page.getByRole('button', { name: 'Wechsel anhalten' }).click(); await expect(page.getByRole('button', { name: 'Wechsel fortsetzen' })).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.reload(); await page.waitForTimeout(2000);
  expect(await page.locator('.takt i').evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});

test('Vorschaubild und Fragen sind für Suchmaschinen ausgezeichnet', async ({ request, baseURL }) => {
  const home = await (await request.get('/')).text(); const image = home.match(/property="og:image" content="([^"]+)"/)?.[1]; expect(image).toContain('/marke/teilen.png');
  expect((await request.get(image!.replace(/^https?:\/\/[^/]+/, baseURL!))).status()).toBe(200);
  expect(await (await request.get('/haeufige-fragen')).text()).toContain('"FAQPage"');
});

test('Uhrzeit in Dortmund bestimmt Tag- oder Nachtansicht, der Knopf geht vor', async ({ page }) => {
  const html = page.locator('html');
  for (const [at, want] of [['2027-01-15T17:59:00Z', 'tag'], ['2027-01-15T18:00:00Z', 'nacht'], ['2027-07-15T04:59:00Z', 'nacht'], ['2027-07-15T05:00:00Z', 'tag']]) {
    await page.clock.setFixedTime(at); await page.goto('/kontakt'); await expect(html).toHaveAttribute('data-zeit', want);
  }
  await page.getByRole('button', { name: 'Nachtansicht einschalten' }).click(); await expect(html).toHaveAttribute('data-zeit', 'nacht');
  await page.reload(); await expect(html).toHaveAttribute('data-zeit', 'nacht'); await expect(page.getByRole('button', { name: 'Tagansicht einschalten' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Fahrzeuge' }).click(); await expect(page).toHaveURL('/fahrzeuge'); await expect(html).toHaveAttribute('data-zeit', 'nacht');
});

test('Galerie zeigt auch Autos, die offline sind; der Bestand nicht', async ({ page }) => {
  await page.goto('/galerie'); const alt = page.locator('section', { has: page.getByRole('heading', { name: 'Nicht mehr verfügbar' }) }); await expect(alt.getByRole('link', { name: /118i/ })).toBeVisible();
  await page.goto('/fahrzeuge'); await expect(page.getByRole('link', { name: /118i/ })).toHaveCount(0);
});
