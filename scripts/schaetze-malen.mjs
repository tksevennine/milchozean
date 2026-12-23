// Malt die vorläufigen Bilder nach schaetze/vorlaeufig: node scripts/schaetze-malen.mjs [name,name]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const nur = process.argv[2]?.split(',') ?? ['shiva', 'shiva-arm', 'airavata', 'lakshmi', 'dhanvantari'];
mkdirSync('schaetze/vorlaeufig', { recursive: true });
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log('FEHLER', e.stack));
await p.setContent('<body></body>'); await p.addScriptTag({ content: readFileSync(new URL('./malerei.js', import.meta.url), 'utf8') });
for (const n of nur) { const d = await p.evaluate((n) => window.malen(n), n); writeFileSync(`schaetze/vorlaeufig/${n}.png`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close();
