import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { loadEnv } from 'vite';
import projects from '../src/content/projects.json' with { type: 'json' };
import { getMetadata, getMetadataTags } from '../src/lib/metadata.ts';
import { homeSectionPath, homeSections, projectPath } from '../src/lib/paths.ts';
const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const origin = env.VITE_SITE_URL;
const template = await readFile('dist/index.html', 'utf8');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
function head(path) {
 const m = getMetadata(path, origin);
 return `<!-- social:start -->
<title>${escape(m.title)}</title>
${getMetadataTags(m).map(([attr,key,value]) => `<meta ${attr}="${key}" content="${escape(value)}" />`).join('\n')}
<!-- social:end -->`;
}
const routes = [...homeSections.map(homeSectionPath), ...projects.map(project => projectPath(project.id))];
for (const prefix of ['', '/en']) {
 for (const route of routes) {
  const path = prefix + route;
  const html = template.replace(/<!-- social:start -->[\s\S]*?<!-- social:end -->/, head(path)).replace('<html lang="es">', `<html lang="${prefix ? 'en' : 'es'}">`);
  const folder = join('dist', path);
  await mkdir(folder, { recursive: true }); await writeFile(join(folder, 'index.html'), html);
  // Also serve clean URLs on hosts that resolve /section through /section.html.
  if (!path.endsWith('/')) await writeFile(join('dist', path + '.html'), html);
 }
}
console.log('Social metadata written into HTML for every home and project route.');
