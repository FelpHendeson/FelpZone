// Copia o jogo (a pasta maguinho/, sem a API) para www/, que vai dentro do APK.
import fs from 'fs';
const src = new URL('../', import.meta.url), dst = new URL('./www/', import.meta.url);
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });
for (const f of ['index.html', 'game.js', 'manifest.webmanifest', 'sw.js']) fs.copyFileSync(new URL(f, src), new URL(f, dst));
for (const d of ['icons', 'sprites', 'fonts', 'js', 'dados']) fs.cpSync(new URL(d + '/', src), new URL(d + '/', dst), { recursive: true });
console.log('jogo copiado para www/');
