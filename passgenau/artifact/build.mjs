import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Baut die veröffentlichbare Vorschauseite: bündelt die echte Engine samt
 * Katalog zu einer Datei und setzt sie in `page.html` ein. Damit läuft auf der
 * Seite derselbe Code wie in der App — es gibt keine zweite, nachgebaute Logik.
 *
 *   node artifact/build.mjs   →   artifact/dist/passgenau.html
 */

const here = dirname(fileURLToPath(import.meta.url));
const PLACEHOLDER = '/*__ENGINE__*/';

const bundle = await build({
  entryPoints: [join(here, 'demo.ts')],
  bundle: true,
  format: 'iife',
  globalName: 'PassGenau',
  minify: true,
  target: 'es2020',
  write: false,
});

const engine = bundle.outputFiles[0].text;
if (engine.includes('</script')) {
  throw new Error('Das Bündel enthält „</script" und würde das Script-Tag vorzeitig schließen.');
}

const template = await readFile(join(here, 'page.html'), 'utf8');
if (!template.includes(PLACEHOLDER)) {
  throw new Error(`page.html enthält den Platzhalter ${PLACEHOLDER} nicht.`);
}
// Ohne Kodierungsangabe rät der Browser, und er rät bei deutschem Text gern
// falsch: aus „Katalogeinträge" wird Mojibake. Die Angabe muss außerdem in die
// ersten 1024 Bytes, sonst hat er schon geraten, bevor er sie liest.
if (!/<meta\s+charset="utf-8"/i.test(template.slice(0, 1024))) {
  throw new Error(
    'page.html deklariert in den ersten 1024 Bytes kein <meta charset="utf-8" />. ' +
      'Ohne die Angabe liest der Browser die Seite als latin-1 und stellt Umlaute falsch dar. ' +
      'Trage das Meta-Tag als erste Zeile der Seite ein.',
  );
}

await mkdir(join(here, 'dist'), { recursive: true });
const outFile = join(here, 'dist', 'passgenau.html');
await writeFile(outFile, template.replace(PLACEHOLDER, engine), 'utf8');

const kb = (text) => `${Math.round(Buffer.byteLength(text) / 1024)} KB`;
console.log(`✓ ${outFile} · Engine ${kb(engine)} · Seite ${kb(template)}`);
