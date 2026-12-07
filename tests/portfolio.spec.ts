import { test, expect } from '@playwright/test';
import { loadEnv } from 'vite';
import { site } from '../src/config/site';
test.beforeEach(async ({ page }) => {
 await page.route('**/*googletagmanager.com/**', route => route.abort());
 await page.route('**/*google-analytics.com/**', route => route.abort());
});

test('internal navigation, language and history keep the same document', async ({ page, isMobile }) => {
 const errors: string[] = [];
 page.on('pageerror', e => errors.push(e.message));
 await page.goto('/');
 await expect(page.locator('h1')).toContainText('hello, Jair here');
 await page.evaluate(() => { (window as unknown as Record<string, unknown>).__documentToken = 'still-alive'; });
 const documents: string[] = [];
 page.on('request', r => { if (r.resourceType() === 'document') documents.push(r.url()); });
 if (isMobile) await page.locator('[data-sidenav-toggle]').click();
 await page.locator('[data-sidenav-link="projects"]').click();
 await expect(page.locator('#projects')).toBeInViewport();
 await expect(page).toHaveURL(/\/projects$/);
 await page.locator('[data-project-card="unsplash-box"]').first().click();
 await expect(page).toHaveURL(/\/projects\/unsplash-box\//);
 await expect(page.locator('h1')).toHaveText('Unsplash Box');
 if (isMobile) await page.locator('[data-sidenav-toggle]').click();
 await page.locator('a[hreflang="en"]').click();
 await expect(page).toHaveURL(/\/en\/projects\/unsplash-box\//);
 await expect(page.locator('html')).toHaveAttribute('lang', 'en');
 await expect(page.getByRole('link', { name: '← Back to index' })).toBeVisible();
 await page.goBack();
 await expect(page.locator('html')).toHaveAttribute('lang', 'es');
 await page.goBack();
 await expect(page.locator('#projects')).toBeInViewport();
 if (isMobile) await page.locator('[data-sidenav-toggle]').click();
 await page.locator('[data-sidenav-link="experience"]').click();
 await expect(page.locator('#experience')).toBeInViewport();
 await expect(page).toHaveURL(/\/experience$/);
 const fractalUp = page.getByRole('heading', { name: /FractalUp/ }).locator('..');
 await expect(fractalUp.locator('time[datetime="2026-11-30"]')).toHaveCount(2);
 await expect(fractalUp.getByText('Presente')).toHaveCount(0);
 await expect(fractalUp.locator('details[open]')).toHaveCount(0);
 const genAi = fractalUp.getByText('GenAI', { exact: true });
 const genAiSummary = genAi.locator('..');
 const genAiMarker = genAiSummary.locator('xpath=../..');
 await genAiSummary.click();
 await expect(genAi).toHaveCSS('color', 'rgb(203, 164, 255)');
 await expect.poll(() => genAiMarker.evaluate(el => getComputedStyle(el, '::before').backgroundColor)).toBe('rgb(203, 164, 255)');
 await genAiSummary.click();
 await expect(genAi).not.toHaveCSS('color', 'rgb(203, 164, 255)');
 const isil = page.getByRole('heading', { name: /ISIL Developers Club/ }).locator('..');
 await expect(isil).toBeVisible();
 await expect(isil).toContainText('Autónomo · Sede Miraflores, Lima, Perú · Presencial');
 const isilRole = isil.locator('details');
 await expect(isilRole).toHaveCount(1);
 await expect(isilRole).not.toHaveAttribute('open', '');
 const isilSummary = isilRole.locator('summary');
 await expect(isilSummary).toContainText('+');
 await isilSummary.click();
 await expect(isilRole.getByText('Angular', { exact: true })).toBeVisible();
 await expect(isilRole.getByText('NodeJS', { exact: true })).toBeVisible();
 await expect(isilRole.getByText('React', { exact: true })).toBeVisible();
 await expect(isilRole.getByRole('link', { name: 'Visitar sitio web' })).toHaveAttribute('href', 'https://isil-club.github.io/');
 await expect(isil.getByRole('heading', { name: 'Comunidad y talleres' })).toBeVisible();
 await expect(isil.getByRole('heading', { name: 'Enseñanza de Angular' })).toBeVisible();
 await expect(isil.getByText('Impulsé la difusión del club', { exact: false })).toBeVisible();
 await expect(isil.getByText('Expliqué el origen y la evolución de Angular', { exact: false })).toBeVisible();
 await isilSummary.click();
 await expect(isilRole).not.toHaveAttribute('open', '');
 await expect(isil.getByText('Co-Founder & Technical Instructor')).not.toHaveCSS('color', 'rgb(203, 164, 255)');
 await expect(isil.getByRole('list').first()).toHaveCSS('border-left-width', '1px');
 await expect(isil.getByRole('list').first()).toHaveCSS('padding-left', '16px');
 await expect(fractalUp.getByRole('list').first()).toHaveCSS('border-left-width', '1px');
 await expect(page.getByText('Co-Founder & Technical Instructor')).toBeVisible();
 if (isMobile) await page.locator('[data-sidenav-toggle]').click();
 await page.locator('[data-sidenav-link="info"]').click();
 await expect(page.locator('#info')).toBeInViewport();
 const photo = page.locator('#info img');
 await expect(photo).toHaveAttribute('src', '/images/profile_1.png');
 await expect.poll(() => photo.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
 const profile = page.getByRole('group', { name: 'Profile' });
 await expect(profile.getByRole('link')).toHaveText(['LinkedIn', 'GitHub', 'Descargar CV']);
 const [cv] = await Promise.all([
  page.waitForEvent('download'),
  profile.getByRole('link', { name: 'Descargar CV' }).click(),
 ]);
 expect(cv.suggestedFilename()).toBe('cv_castaneda_jair.pdf');
 expect(await cv.failure()).toBeNull();
 await expect(page.locator('[data-sidenav-link][aria-current="location"]')).toHaveCount(1);
 await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => { (window as unknown as Record<string, unknown>).__copied = text; } } }));
 await page.locator('#info a[href^="mailto:"]').click();
 await expect(page.locator('[role="status"]')).toHaveText('Correo copiado al portapapeles');
 expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).__documentToken)).toBe('still-alive');
 expect(documents).toEqual([]);
 expect(errors).toEqual([]);
 await page.screenshot({ path: `test-results/${isMobile ? 'mobile' : 'desktop'}-info.png`, fullPage: true });
});

test('project previews, carousel, keyboard and repeat visits work', async ({ page, isMobile }) => {
 test.skip(isMobile, 'Project previews are desktop-only');
 const errors: string[] = [];
 page.on('pageerror', e => errors.push(e.message));
 await page.goto('/projects');
 const koyora = page.locator('[data-project-panel="koyora"]');
 await expect(koyora.locator('h3 + [data-carousel]')).toBeVisible();
 await expect(koyora.locator('[data-track] img')).toHaveCount(3);
 await expect(koyora.getByRole('list', { name: 'Stack' }).getByRole('listitem')).toHaveCount(6);
 const rail = page.locator('#projects [data-project-list]');
 const topEdge = page.locator('#projects [data-scroll-edge="top"]');
 const bottomEdge = page.locator('#projects [data-scroll-edge="bottom"]');
 await expect(topEdge).toBeHidden();
 await expect(bottomEdge).toBeInViewport();
 const railBox = (await rail.boundingBox())!;
 const bottomBox = (await bottomEdge.boundingBox())!;
 expect(bottomBox.y + bottomBox.height).toBeCloseTo(railBox.y + railBox.height, 0);
 expect(bottomBox.width).toBeLessThanOrEqual(320);
 await expect(bottomEdge.locator('div').first()).toHaveCSS('backdrop-filter', 'blur(2px)');
 await expect(bottomEdge.locator('div').last()).toHaveCSS('backdrop-filter', 'blur(9px)');
 await expect(bottomEdge).toHaveCSS('pointer-events', 'none');

 await rail.evaluate(el => { el.scrollTop = (el.scrollHeight - el.clientHeight) / 2; });
 await expect(topEdge).toBeInViewport();
 await expect(bottomEdge).toBeInViewport();
 expect((await topEdge.boundingBox())!.y).toBeCloseTo(railBox.y, 0);
 expect((await bottomEdge.boundingBox())!.y).toBeCloseTo(bottomBox.y, 0);

 await rail.evaluate(el => { el.scrollTop = el.scrollHeight; });
 await expect(topEdge).toBeInViewport();
 await expect(bottomEdge).toBeHidden();
 await rail.evaluate(el => { el.scrollTop = 0; });
 await expect(topEdge).toBeHidden();
 await expect(bottomEdge).toBeInViewport();
 await page.locator('[data-project-card="unsplash-box"]').first().hover();
 const panel = page.locator('[data-project-panel="unsplash-box"]');
 await expect(panel).toBeVisible();
 await panel.locator('[data-next]').click();
 await expect(panel.locator('[data-dot="1"]')).toHaveAttribute('aria-current', 'true');
 await panel.locator('[data-prev]').click();
 await expect(panel.locator('[data-dot="0"]')).toHaveAttribute('aria-current', 'true');
 await panel.locator('[data-next]').focus();
 await page.keyboard.press('ArrowRight');
 await expect(panel.locator('[data-dot="1"]')).toHaveAttribute('aria-current', 'true');
 await expect(page.locator('[data-sidenav-link="projects"]')).toHaveAttribute('aria-current', 'location');
 for (let i = 0; i < 3; i++) {
  await page.locator('[data-project-card="melon-podoromo"]').first().click();
  await expect(page.locator('h1')).toHaveText('Melon Podoromo');
  await page.getByRole('link', { name: '← Volver al índice' }).click();
  await expect(page.locator('#projects')).toBeInViewport();
 }
 await page.locator('[data-sidenav-link="experience"]').focus();
 await page.keyboard.press('Enter');
 await expect(page.locator('[data-sidenav-link="experience"]')).toHaveAttribute('aria-current', 'location');
 await expect(page.locator('#experience')).toBeInViewport();
 await page.locator('[data-sidenav-link="projects"]').focus();
 await page.keyboard.press('Enter');
 await expect(page.locator('[data-sidenav-link="projects"]')).toHaveAttribute('aria-current', 'location');
 expect(errors).toEqual([]);
 await page.screenshot({ path: 'test-results/desktop-projects.png', fullPage: true });
});

test('direct project routes, social HTML and assets work without JavaScript', async ({ request }) => {
 const origin = loadEnv('production', process.cwd(), 'VITE_').VITE_SITE_URL || site.url;
 for (const prefix of ['', '/en']) {
  for (const route of ['/', '/projects', '/experience', '/info', '/projects/koyora/', '/projects/melon-podoromo/', '/projects/unsplash-box/', '/projects/microservices-java-bff/']) {
   const path = prefix + route;
   const response = await request.get(path);
   expect(response.status()).toBe(200);
   const html = await response.text();
   expect(html).toContain(`<html lang="${prefix ? 'en' : 'es'}">`);
   expect(html).toContain('property="og:title"');
   expect(html).toContain('property="og:description"');
   expect(html).toContain(`property="og:url" content="${new URL(path, origin).href}"`);
   const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
   expect(image).toBeTruthy();
   const imageResponse = await request.get(new URL(image!).pathname);
   expect(imageResponse.status()).toBe(200);
   expect(imageResponse.headers()['content-type']).toContain('image/jpeg');
   expect(html).toContain('id="app"');
   expect(html).not.toContain('astro');
  }
 }
});

test('deep routes, unknown routes and legacy redirects render correctly', async ({ page }) => {
 await page.goto('/en/projects/unsplash-box/');
 await expect(page.locator('h1')).toHaveText('Unsplash Box');
 await page.reload();
 await expect(page.locator('h1')).toHaveText('Unsplash Box');
 await page.goto('/projects/unknown/');
 await expect(page.locator('h1')).toContainText('404');
 await page.goto('/en/info/');
 await expect(page).toHaveURL(/\/en\/info$/);
 await expect(page.locator('#info')).toBeInViewport();
 await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('Koyora presents the demo and workflow before technical details', async ({ page }) => {
 await page.goto('/projects/koyora/');
 const summary = page.getByText('Koyora convierte una consigna', { exact: false });
 const demo = page.getByRole('button', { name: 'Reproducir Planificación y seguimiento del trabajo' });
 const workflow = page.getByRole('region', { name: 'Cómo funciona' });
 const architecture = page.locator('details').filter({ hasText: 'Arquitectura y detalles técnicos' });
 const gallery = page.getByRole('region', { name: 'Capturas', exact: true });

 await expect(page.locator('article header h1 + ul')).toContainText('Phoenix LiveView');
 await expect(architecture.getByRole('link', { name: 'Phoenix LiveView' })).toHaveCount(0);
 await expect(gallery.getByRole('button')).toHaveCount(4);
 await gallery.scrollIntoViewIfNeeded();
 await expect.poll(() => gallery.locator('img').evaluateAll(images => (
  images.every(image => (image as HTMLImageElement).naturalWidth > 0)
 ))).toBe(true);
 const rows = await gallery.locator('li').evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
 expect(rows[0]).toBe(rows[1]);
 expect(rows[2]).toBe(rows[3]);
 expect(rows[0]).toBeLessThan(rows[2]);
 await expect(gallery.getByRole('button').first()).toHaveAttribute('aria-haspopup', 'dialog');
 await expect(summary).toBeVisible();
 await expect(demo).toBeVisible();
 await expect.poll(() => demo.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
 expect(await summary.evaluate(el => el.nextElementSibling?.querySelector('button')?.getAttribute('aria-label')))
  .toBe(await demo.getAttribute('aria-label'));
 await expect(workflow.getByRole('heading', { level: 3 })).toHaveText([
  'Adjuntar la consigna', 'Aprobar la propuesta', 'Investigar con fuentes', 'Revisar y exportar',
 ]);
 await expect(architecture).not.toHaveAttribute('open', '');
 await architecture.locator('summary').click();
 await expect(architecture.getByText('Logfire instrumenta PydanticAI', { exact: false })).toBeVisible();

 await page.route('**/overview.a95e34a20f.webp', route => route.abort());
 await page.reload();
 await expect(demo.locator('img')).toHaveCount(0);
 await expect(demo).toBeVisible();
});

test('Koyora opens its screenshots in a modal and keeps navigation on the page', async ({ page, isMobile }) => {
 await page.goto('/projects/koyora/');
 const thumbnails = page.getByRole('region', { name: 'Capturas', exact: true }).getByRole('button');
 const imageSources = await thumbnails.locator('img').evaluateAll(images => images.map(image => image.getAttribute('src')));
 const secondThumbnail = thumbnails.nth(1);
 await secondThumbnail.click();

 const viewer = page.getByRole('dialog', { name: 'Capturas de Koyora' });
 const photo = viewer.getByRole('img');
 const close = viewer.getByRole('button', { name: 'Cerrar visor' });
 await expect(viewer).toBeVisible();
 await expect(viewer.getByText('2 / 4')).toBeVisible();
 await expect(photo).toHaveAttribute('src', imageSources[1]!);
 await expect(close).toBeFocused();
 const thumbnailSize = await secondThumbnail.boundingBox();
 const photoSize = await photo.boundingBox();
 expect(photoSize!.width).toBeGreaterThan(thumbnailSize!.width);
 if (!isMobile) {
  const panel = (await viewer.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(panel.x).toBeGreaterThan(viewport.width * .4);
  expect(panel.width).toBeLessThan(viewport.width * .55);
  expect(panel.height).toBeLessThan(viewport.height * .77);
 }

 const next = viewer.getByRole('button', { name: 'Imagen siguiente' });
 for (const index of [2, 3, 0]) {
  await next.click();
  await expect(photo).toHaveAttribute('src', imageSources[index]!);
 }
 await page.keyboard.press('ArrowLeft');
 await expect(photo).toHaveAttribute('src', imageSources[3]!);
 await viewer.getByRole('button', { name: 'Imagen anterior' }).click();
 await expect(photo).toHaveAttribute('src', imageSources[2]!);

 if (isMobile) {
  const session = await page.context().newCDPSession(page);
  const box = (await photo.boundingBox())!;
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  async function swipe(dx: number, dy: number) {
   const point = (progress: number) => ({ x: Math.round(center.x + dx * progress), y: Math.round(center.y + dy * progress) });
   await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(0)] });
   for (const progress of [.25, .5, 1]) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(progress)] });
   }
   await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await swipe(8, 75);
  await expect(photo).toHaveAttribute('src', imageSources[2]!);
  await swipe(-95, 4);
  await expect(photo).toHaveAttribute('src', imageSources[3]!);
  await swipe(95, -4);
  await expect(photo).toHaveAttribute('src', imageSources[2]!);
  await session.detach();
 }

 await page.keyboard.press('Escape');
 await expect(viewer).toBeHidden();
 await expect(secondThumbnail).toBeFocused();
 await expect(page).toHaveURL(/\/projects\/koyora\/$/);
 expect(page.context().pages()).toHaveLength(1);
});

test('Koyora animates the screenshot from its thumbnail when motion is enabled', async ({ page }) => {
 await page.emulateMedia({ reducedMotion: 'no-preference' });
 await page.goto('/projects/koyora/');
 const firstThumbnail = page.getByRole('region', { name: 'Capturas', exact: true }).getByRole('button').first();
 const animation = await firstThumbnail.evaluate((button: HTMLButtonElement) => {
  button.scrollIntoView();
  button.click();
  return new Promise<Keyframe[] | undefined>(resolve => requestAnimationFrame(() => {
   const viewer = document.querySelector('dialog[open]');
   const effect = viewer?.getAnimations()[0]?.effect as KeyframeEffect | undefined;
   resolve(effect?.getKeyframes());
  }));
 });
 expect(animation?.[0]?.transform).toContain('scale(');
 expect(animation?.[1]?.transform).toBe('none');
});

test('the financial microservices project shows its architecture and API response', async ({ page }) => {
 await page.goto('/projects');
 const cards = page.locator('#projects [data-project-card]');
 await expect(cards.nth(1)).toHaveAttribute('data-project-card', 'microservices-java-bff');
 await expect(cards.nth(1)).toContainText('#02');
 await cards.nth(1).click();
 await expect(page).toHaveURL(/\/projects\/microservices-java-bff\/$/);
 await expect(page.getByRole('heading', { level: 1 })).toHaveText('Microservicios financieros · Java BFF');
 const article = page.locator('article');
 await expect(article.locator('header h1 + ul')).toContainText('Spring Boot');
 const diagram = article.getByRole('img', { name: /Diagrama del proyecto/ });
 await expect.poll(() => diagram.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1668);
 await expect(article.getByRole('link', { name: /GitHub/ }).first()).toHaveAttribute('href', 'https://github.com/Anemone3/microservices-java-bff');
 await expect(article.getByRole('link', { name: 'Demo' })).toHaveCount(0);

 const example = article.getByRole('region', { name: 'Consulta financiera consolidada' });
 await expect(example).toContainText('GET /api/customer-finances/{documentNumber}');
 const response = JSON.parse(await example.locator('pre code').innerText());
 expect(response.productsFinances[0].productFinance.productType).toBe('AHORRO');

 const architecture = article.getByRole('region', { name: 'Arquitectura y detalles técnicos' });
 await expect(architecture.getByText(/Spring Authorization Server/)).toBeVisible();
 await expect(article.locator('details')).toHaveCount(0);
 const diagramSource = await diagram.getAttribute('src');
 expect(await architecture.evaluate(el => el.nextElementSibling?.querySelector('img')?.getAttribute('src'))).toBe(diagramSource);

 await page.goto('/en/projects/microservices-java-bff/');
 await expect(page.getByRole('heading', { name: 'Consolidated financial lookup' })).toBeVisible();
});

test('the open project card returns to its own preview', async ({ page, isMobile }) => {
 test.skip(isMobile, 'The project rail is desktop-only');
 await page.emulateMedia({ reducedMotion: 'no-preference' });
 await page.goto('/projects/microservices-java-bff/');
 const detail = page.locator('#project-detail');
 const rail = detail.locator('[data-project-list]');
 const topEdge = detail.locator('[data-scroll-edge="top"]');
 const bottomEdge = detail.locator('[data-scroll-edge="bottom"]');
 await expect(topEdge).toBeHidden();
 await expect(bottomEdge).toBeInViewport();
 await rail.evaluate(el => { el.scrollTop = (el.scrollHeight - el.clientHeight) / 2; });
 const article = (await detail.locator('article').boundingBox())!;
 for (const edge of [topEdge, bottomEdge]) {
  await expect(edge).toBeInViewport();
  await expect(edge.locator('div').last()).toHaveCSS('backdrop-filter', 'blur(9px)');
  const box = (await edge.boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(article.x);
 }
 const financeCard = page.locator('[data-project-card="microservices-java-bff"]');
 await expect(financeCard).toHaveCSS('opacity', '1');
 const otherCard = rail.locator('[data-project-card="melon-podoromo"]');
 await expect(otherCard).toHaveCSS('opacity', '0.6');
 await otherCard.hover();
 await expect(otherCard).toHaveCSS('opacity', '1');
 await expect(financeCard).toHaveCSS('opacity', '1');
 await expect(financeCard).toHaveAccessibleName(/Volver a la vista previa/);
 await financeCard.click();
 await expect(page).toHaveURL(/\/projects$/);
 const preview = page.locator('[data-project-panel="microservices-java-bff"]');
 await expect(preview).toBeVisible();
 const source = preview.getByRole('link', { name: /GitHub/ });
 await expect(source).toHaveAttribute('href', 'https://github.com/Anemone3/microservices-java-bff');
 await expect(source).toHaveText('Código');
 await expect(preview).not.toHaveClass(/animate-panel-in/);
 await expect(preview.locator('..')).not.toHaveAttribute('data-reveal');
 await expect(page.locator('#projects > div').first()).not.toHaveAttribute('data-reveal');
 await expect(preview.getByText('Demo', { exact: true })).toHaveCount(0);
 await expect(preview.getByText('Private', { exact: true })).toHaveCount(0);
 const koyoraCard = page.locator('[data-project-card="koyora"]').first();
 await koyoraCard.hover();
 await expect(page.locator('[data-project-panel="koyora"]')).toHaveClass(/animate-panel-in/);
 await koyoraCard.click();
 await expect(page).toHaveURL(/\/projects\/koyora\/$/);
});

test('a detailed project offers a back-to-top button after scrolling', async ({ page }) => {
 await page.goto('/projects/koyora/');
 const header = page.locator('article header');
 await expect(header.getByRole('link', { name: '← Volver al índice' })).toBeVisible();
 await expect(header.getByRole('link', { name: /Siguiente: Microservicios financieros/ })).toHaveAttribute('href', '/projects/microservices-java-bff/');

 const backToTop = page.getByRole('button', { name: 'Volver arriba' });
 await expect(backToTop).toBeHidden();
 await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
 await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
 await expect(backToTop).toBeInViewport();
 await backToTop.click();
 await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
 await expect(backToTop).toBeHidden();
});

test('returning from a lower project restores the index list scroll position', async ({ page, isMobile }) => {
 test.skip(isMobile, 'The project list scrolls independently on desktop');
 await page.setViewportSize({ width: 1440, height: 720 });
 await page.goto('/projects');

 const indexRail = page.locator('#projects [data-project-list]');
 const lastCard = page.locator('[data-project-card="unsplash-box"]');
 await indexRail.evaluate(el => { el.scrollTop = el.scrollHeight; });
 await lastCard.scrollIntoViewIfNeeded();
 const scrollTop = await indexRail.evaluate(el => el.scrollTop);
 expect(scrollTop).toBeGreaterThan(100);
 await lastCard.click();
 await expect(page).toHaveURL(/\/projects\/unsplash-box\/$/);

 await lastCard.click();
 await expect(page).toHaveURL(/\/projects$/);
 await expect(page.locator('[data-project-panel="unsplash-box"]')).toBeVisible();
 await expect.poll(() => indexRail.evaluate(el => el.scrollTop)).toBe(scrollTop);
 await expect(lastCard).toBeInViewport({ ratio: .95 });
});

test('pulling past the end closes the detail and resumes the main portfolio', async ({ page, isMobile }) => {
 async function scrollToEnd() {
  const lastImage = page.locator('article img').last();
  await lastImage.scrollIntoViewIfNeeded();
  await expect.poll(() => lastImage.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
 }

 if (!isMobile) {
  await page.setViewportSize({ width: 1827, height: 884 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
 }
 await page.goto('/projects/unsplash-box/');
 const nextSection = page.getByRole('button', { name: 'Bajar a Experience' });
 const backToTop = page.getByRole('button', { name: 'Volver arriba' });
 await expect(nextSection).toBeHidden();
 await scrollToEnd();
 await expect(nextSection).toBeHidden();
 await expect(page.locator('#experience')).toHaveCount(0);

 const viewport = page.viewportSize()!;
 if (isMobile) {
  const session = await page.context().newCDPSession(page);
  const x = Math.round(viewport.width * .75);
  const y = Math.round(viewport.height * .7);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 50 }] });
  await expect(nextSection).toBeInViewport();
  await expect(page.locator('#experience')).toHaveCount(0);
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(nextSection).toBeHidden();
  await expect(page.locator('#project-detail')).toBeVisible();
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (const offset of [100, 150, 200, 250, 300, 350]) {
   await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - offset }] });
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
 } else {
  await page.mouse.move(viewport.width - 100, viewport.height * .7);
  await page.mouse.wheel(0, 100);
  await expect.poll(() => nextSection.evaluate(el => Number(getComputedStyle(el).getPropertyValue('--end-stretch')))).toBeGreaterThan(1);
  const arrow = (await nextSection.boundingBox())!;
  expect(arrow.x + arrow.width / 2).toBeCloseTo(viewport.width / 2, 0);
  await expect(page.locator('#experience')).toHaveCount(0);
  await expect(nextSection).toHaveCSS('color', 'rgb(203, 164, 255)');
  await expect(nextSection.locator('[data-pull-progress]')).toBeVisible();
  await expect(nextSection).toHaveClass(/end-arrow-leave-active/);
  await expect(nextSection).toBeHidden();
  await expect(page.locator('#project-detail')).toBeVisible();
  await page.evaluate(() => {
   for (let step = 0; step < 20; step++) window.dispatchEvent(new WheelEvent('wheel', { deltaY: 2000 }));
  });
  await expect(page.locator('#project-detail')).toBeVisible();
  await expect(async () => {
   await page.mouse.wheel(0, 180);
   await expect(page).toHaveURL(/\/experience$/, { timeout: 500 });
  }).toPass({ timeout: 6000, intervals: [30] });
 }

 await expect(page).toHaveURL(/\/experience$/);
 await expect(page.locator('#experience')).toBeInViewport();
 await expect(nextSection).toBeHidden();
 await expect(backToTop).toHaveCount(0);
 const experienceNav = page.locator('[data-sidenav-link="experience"]');
 const projectsNav = page.locator('[data-sidenav-link="projects"]');
 const projectDetail = page.locator('#project-detail');
 await expect(experienceNav).toHaveAttribute('aria-current', 'location');
 await expect(projectDetail).toHaveCount(0);
 await expect.poll(() => page.locator('#experience').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThanOrEqual(2);

 await page.locator('#info').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
 await expect(page.locator('[data-sidenav-link="info"]')).toHaveAttribute('aria-current', 'location');
 await expect(page.locator('#info')).toBeInViewport();
 await expect(page).toHaveURL(/\/info$/);
 await page.locator('#top').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
 await expect(page.locator('[data-sidenav-link="top"]')).toHaveAttribute('aria-current', 'location');
 await expect(page).toHaveURL(url => url.pathname === '/');
 await page.locator('#projects').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
 await expect(projectsNav).toHaveAttribute('aria-current', 'location');
 await expect(page.locator('#projects')).toBeInViewport();
 await expect(projectDetail).toHaveCount(0);
 await expect(backToTop).toHaveCount(0);
 await expect(page).toHaveURL(/\/projects$/);
 if (!isMobile) await expect(page.locator('[data-project-panel="unsplash-box"] [data-carousel]')).toBeInViewport();
 await page.locator('[data-project-card="unsplash-box"]').click();
 await expect(projectDetail.getByRole('heading', { level: 1, name: 'Unsplash Box' })).toBeVisible();

 await page.goto('/en/projects/unsplash-box/');
 await scrollToEnd();
 await page.keyboard.press('PageDown');
 await page.getByRole('button', { name: 'Go to Experience' }).click();
 await expect(page.locator('#experience')).toBeInViewport();
 await expect(page).toHaveURL(/\/en\/experience$/);
});

test('the greeting has no snow effect in December', async ({ page }) => {
 await page.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'));
 await page.goto('/');
 const top = page.locator('#top');
 await expect(top.getByText('Software Engineer', { exact: true })).toBeVisible();
 await expect(top.locator('[data-december-snow]')).toHaveCount(0);
});

test('scrolling updates localized section paths without snapping or adding history entries', async ({ page }) => {
 for (const prefix of ['', '/en']) {
  await page.goto(`${prefix}/`);
  await page.evaluate(() => { document.documentElement.dataset.scrollSession = 'original'; });
  const historyLength = await page.evaluate(() => history.length);
  for (const section of ['projects', 'experience', 'info', 'top']) {
   const scrollTop = await page.locator(`#${section}`).evaluate((el, id) => {
    const top = Math.round(el.getBoundingClientRect().top + window.scrollY) + (id === 'info' ? 0 : 64);
    window.scrollTo({ top, behavior: 'instant' });
    return window.scrollY;
   }, section);
   const path = section === 'top' ? `${prefix}/` : `${prefix}/${section}`;
   await expect(page).toHaveURL(url => url.pathname === path);
   await expect(page.locator(`[data-sidenav-link="${section}"]`)).toHaveAttribute('aria-current', 'location');
   expect(await page.evaluate(() => window.scrollY)).toBe(scrollTop);
  }
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await expect(page.locator('html')).toHaveAttribute('data-scroll-session', 'original');
 }
});


test('the page scrolls vertically on home and project routes', async ({ page }) => {
 await page.emulateMedia({ reducedMotion: 'no-preference' });
 await page.goto('/');
 await page.mouse.move(page.viewportSize()!.width - 30, 500);
 await page.mouse.wheel(0, 300);
 await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
 expect(await page.evaluate(() => window.scrollX)).toBe(0);
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
 await page.goto('/projects');
 await page.locator('[data-project-card="melon-podoromo"]').first().click();
 await expect(page.locator('h1')).toHaveText('Melon Podoromo');
 await page.mouse.move(page.viewportSize()!.width - 30, 500);
 await page.mouse.wheel(0, 800);
 await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
 expect(await page.evaluate(() => window.scrollX)).toBe(0);
});


test('section routes support direct entry, history, language and old bookmarks', async ({ page, isMobile }) => {
 await page.goto('/experience');
 await expect(page.locator('#experience')).toBeInViewport();
 await expect(page).toHaveURL(/\/experience$/);
 await page.reload();
 await expect(page.locator('#experience')).toBeInViewport();
 if (isMobile) await page.locator('[data-sidenav-toggle]').click();
 await page.locator('a[hreflang="en"]').click();
 await expect(page).toHaveURL(/\/en\/experience$/);
 await expect(page.locator('#experience')).toBeInViewport();
 if (isMobile) await page.locator('[data-sidenav-toggle]').click();
 await page.locator('[data-sidenav-link="info"]').click();
 await expect(page).toHaveURL(/\/en\/info$/);
 await page.goBack();
 await expect(page).toHaveURL(/\/en\/experience$/);
 await expect(page.locator('#experience')).toBeInViewport();
 await page.goto('/#experience');
 await expect(page).toHaveURL(/\/experience$/);
 await expect(page.locator('#experience')).toBeInViewport();
});
