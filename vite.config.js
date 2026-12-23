import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';

// Bilder der Schätze: Liegt schaetze/<name>.png vor, gilt dieses, sonst die vorläufige Zeichnung.
// Nur die wirklich gebrauchten Bilder kommen in die fertige Seite.
function schatzbilder() {
  const id = '\0schatzbilder', namen = ['shiva', 'airavata', 'lakshmi', 'dhanvantari'];
  let wurzel;
  return {
    name: 'schatzbilder',
    configResolved(c) { wurzel = c.root; },
    resolveId: (q) => (q === 'virtual:schatzbilder' ? id : null),
    load(q) {
      if (q !== id) return null;
      const zeilen = [], felder = [];
      namen.forEach((n, i) => {
        const eigen = existsSync(`${wurzel}/schaetze/${n}.png`), arm = n === 'shiva' && !eigen;
        zeilen.push(`import b${i} from '/schaetze/${eigen ? '' : 'vorlaeufig/'}${n}.png?url';`);
        if (arm) zeilen.push(`import arm from '/schaetze/vorlaeufig/shiva-arm.png?url';`);
        felder.push(`'${n}': { url: b${i}, eigen: ${eigen}${arm ? ', arm' : ''} }`);
      });
      return `${zeilen.join('\n')}\nexport default { ${felder.join(', ')} };`;
    },
    configureServer(s) { // ein neu abgelegtes oder gelöschtes Bild wirkt sofort
      const neu = (f) => { if (/schaetze[\\/][^\\/]+\.png$/.test(f)) { const m = s.moduleGraph.getModuleById(id); if (m) s.moduleGraph.invalidateModule(m); s.ws.send({ type: 'full-reload' }); } };
      s.watcher.on('add', neu); s.watcher.on('unlink', neu);
    },
  };
}

// --mode einzeldatei bettet auch die Bilder ein, damit eine einzelne HTML-Datei entsteht
export default defineConfig(({ mode }) => ({
  base: './', plugins: [schatzbilder()],
  build: { chunkSizeWarningLimit: 900, ...(mode === 'einzeldatei' && { assetsInlineLimit: 1e9, outDir: 'dist-einzeln' }) },
}));
