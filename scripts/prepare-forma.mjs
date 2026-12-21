// Prepare a pinned, same-origin Forma renderer for the 3D head step.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ui = fileURLToPath(new URL('../', import.meta.url));
const publicDir = process.argv[2];
if (!publicDir) throw new Error('Pass the web app public directory');
cpSync(join(ui, 'assets/hairstyles'), join(publicDir, 'hairstyles'), { recursive: true });
const revision = '05de122be45e085ea1a5b3914f628e3201384a36';
const output = join(publicDir, 'forma');
const adapter = readFileSync(new URL('forma-renderer.js', import.meta.url), 'utf8');
const key = createHash('sha256').update(revision).update(adapter).update(readFileSync(import.meta.filename)).digest('hex');
const stamp = join(output, 'renderer-version.txt');
if (existsSync(stamp) && readFileSync(stamp, 'utf8') === key &&
    existsSync(join(output, 'renderer.js')) && !process.argv.includes('--force')) process.exit(0);

const cache = join(tmpdir(), 'characterbuilder-forma-' + revision.slice(0, 12));
const upstream = process.env.CHARACTERBUILDER_FORMA_SOURCE || cache;
if (!existsSync(join(upstream, '.git'))) {
  execFileSync('git', ['clone', '--depth', '1', '--branch', 'v7.8.0',
    'https://github.com/Zacklinkk/forma-head.git', upstream], { stdio: 'inherit' });
}
if (execFileSync('git', ['rev-parse', 'HEAD'], { cwd: upstream, encoding: 'utf8' }).trim() !== revision)
  throw new Error('The Forma source must be pinned to the reviewed revision');
execFileSync('git', ['diff', '--quiet', 'HEAD', '--', 'src', 'kit'], { cwd: upstream });
const esbuild = join(upstream, 'node_modules/esbuild/lib/main.js');
if (!existsSync(esbuild))
  execFileSync('npm', ['ci', '--ignore-scripts', '--no-fund', '--no-audit'], { cwd: upstream, stdio: 'inherit' });
const { build } = await import(pathToFileURL(esbuild).href);
const work = mkdtempSync(join(tmpdir(), 'characterbuilder-forma-build-'));
const sha = (value) => createHash('sha256').update(value).digest('hex');
try {
  const manifest = JSON.parse(readFileSync(join(upstream, 'kit/manifest.json'), 'utf8'));
  const names = ['face.bin', 'fields.bin', 'oral.bin', 'brows.bin', 'complexion.webp',
    'complexion-alt.webp', 'groom.bin', 'style1.bin', 'style2.bin', 'style3.bin',
    'style4.bin', 'style5.bin', 'atlas.bin'];
  mkdirSync(join(work, 'assets'));
  for (const pack of new Set(names.map((name) => manifest.assets[name].pack))) {
    const file = readFileSync(join(upstream, 'kit', pack), 'utf8').trim();
    const match = /^Object\.assign\(globalThis\.FORMA_ASSETS,(\{[\s\S]*\})\);?$/.exec(file);
    if (!match) throw new Error('Unexpected Forma asset pack: ' + pack);
    const packaged = JSON.parse(match[1]);
    for (const name of names.filter((item) => manifest.assets[item].pack === pack)) {
      const bytes = Buffer.from(packaged[name], 'base64');
      if (sha(bytes) !== manifest.assets[name].sha256) throw new Error('Invalid Forma asset: ' + name);
      writeFileSync(join(work, 'assets', name), bytes);
    }
  }

  const found = "fetch('./assets/'+key)";
  const source = join(upstream, 'src/rig.js');
  const rig = readFileSync(source, 'utf8');
  if (!rig.includes(found)) throw new Error('Forma asset location changed');
  await build({
    stdin: { contents: adapter, resolveDir: upstream, sourcefile: 'characterbuilder-forma.js' },
    bundle: true, minify: true, format: 'esm', target: 'es2022',
    define: { __FORMA_CASES__: 'false', __FORMA_ARTIST__: 'false', __FORMA_TEST__: 'false' },
    outfile: join(work, 'renderer.js'),
    plugins: [{
      name: 'forma-same-origin-assets',
      setup(build) {
        build.onLoad({ filter: /\/src\/rig\.js$/ }, ({ path }) => {
          if (path !== source) return;
          return {
            contents: rig.replace(found, "fetch(new URL('./assets/'+key, import.meta.url))"),
            resolveDir: join(upstream, 'src'),
          };
        });
      },
    }],
  });

  const loaded = await import(pathToFileURL(join(work, 'renderer.js')).href);
  const sourceTypes = join(ui, '../characterbuilder_types/src/face/forma.ts');
  const types = await import(existsSync(sourceTypes) ? pathToFileURL(sourceTypes).href : '@sudobility/characterbuilder_types');
  for (const [actual, expected] of [
    [loaded.controls.map(({ key }) => key), types.FORMA_CONTROL_KEYS],
    [Object.keys(loaded.getDefaults().flags), types.FORMA_FLAG_KEYS],
  ]) {
    if ([...actual].sort().join(' ') !== [...expected].sort().join(' '))
      throw new Error('The stored 3D controls do not match the pinned Forma renderer');
  }
  for (const file of ['LICENSE', 'docs/credits.md', 'src/assets/NOTICE.txt',
    'src/assets/three.LICENSE.txt', 'src/assets/hair-shader.LICENSE.txt'])
    copyFileSync(join(upstream, file), join(work, file.split('/').pop()));
  mkdirSync(join(output, 'assets'), { recursive: true });
  for (const name of names) copyFileSync(join(work, 'assets', name), join(output, 'assets', name));
  for (const name of ['renderer.js', 'LICENSE', 'credits.md', 'NOTICE.txt', 'three.LICENSE.txt', 'hair-shader.LICENSE.txt'])
    copyFileSync(join(work, name), join(output, name));
  writeFileSync(stamp, key);
  console.log('Prepared Forma renderer and verified', loaded.controls.length, 'controls.');
} finally {
  rmSync(work, { recursive: true, force: true });
}
