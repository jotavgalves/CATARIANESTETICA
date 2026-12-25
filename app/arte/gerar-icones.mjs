/**
 * Gera favicon, ícones de celular e a imagem de compartilhamento do site.
 * node arte/gerar-icones.mjs --ferramentas <pasta com node_modules de sharp e puppeteer-core> --chrome <chrome.exe>
 */
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values: opcoes } = parseArgs({ options: { ferramentas: { type: 'string' }, chrome: { type: 'string' } } });
const exigir = createRequire(join(resolve(opcoes.ferramentas), 'x.js'));
const sharp = exigir('sharp');
const puppeteer = exigir('puppeteer-core');
const publica = resolve(import.meta.dirname, '../public');

const marca = await readFile(join(publica, 'assets/marca-nude.svg'), 'utf8');
const desenho = marca.match(/<path[\s\S]*\/>/)[0].replaceAll('<path', '<path fill="#fbe9dd" stroke="#fbe9dd" stroke-width="20" stroke-linejoin="round"');

/** Só o alto da figura: inteira, ela vira um risco no tamanho de aba. */
const icone = (canto) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><rect width="640" height="640" rx="${canto}" fill="#561925"/><g transform="translate(-219 -60)">${desenho}</g></svg>\n`;
await writeFile(join(publica, 'favicon.svg'), icone(140));
for (const [nome, lado, canto] of [['favicon-48', 48, 140], ['apple-touch-icon', 180, 0], ['icone-192', 192, 0], ['icone-512', 512, 0]]) {
  await sharp(Buffer.from(icone(canto)), { density: 300 }).resize(lado, lado).png({ compressionLevel: 9 }).toFile(join(publica, `${nome}.png`));
}

const navegador = await puppeteer.launch({ executablePath: opcoes.chrome, headless: true, args: ['--allow-file-access-from-files'] });
const pagina = await navegador.newPage();
await pagina.setViewport({ width: 1200, height: 630 });
await pagina.goto(pathToFileURL(resolve(import.meta.dirname, 'compartilhar.html')).href, { waitUntil: 'networkidle0' });
await pagina.evaluate(() => globalThis.document.fonts.ready);
const foto = await pagina.screenshot({ type: 'png' });
await navegador.close();
await sharp(foto).jpeg({ quality: 86, mozjpeg: true }).toFile(join(publica, 'og.jpg'));
