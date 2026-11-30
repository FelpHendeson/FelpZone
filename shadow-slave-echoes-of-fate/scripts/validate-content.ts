// Valida data/*.json: JSON Schema 2020-12 (catálogo) + regras referenciais (todos).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { validateContent } from '../packages/content/src/validate.ts';

const require = createRequire(import.meta.url);
const Ajv2020 = require('ajv/dist/2020').default;
const root = (p: string) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const read = (p: string) => JSON.parse(readFileSync(root(p), 'utf8'));

const content = { catalog: read('data/catalog.json'), maps: read('data/maps.json'), vigilia: read('data/vigilia.json'), bacia: read('data/bacia.json') };
const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(read('data/catalog.schema.json'));
let failed = false;
if (!validate(content.catalog)) {
  failed = true;
  for (const e of validate.errors ?? []) console.error(`schema: catalog${e.instancePath} ${e.message}`);
}
const issues = validateContent(content);
for (const i of issues) console.error(`ref: ${i.path} — ${i.message}`);
if (issues.length) failed = true;
if (failed) process.exit(1);
console.log(`conteúdo válido: ${content.maps.maps.length} mapas, ${content.vigilia.objects.length + content.bacia.objects.length} objetos, ${content.vigilia.npcs.length + content.bacia.npcs.length} NPCs, ${content.catalog.aspects.length} Aspectos, ${content.catalog.creatures.length} espécies`);
