import {promises as fs} from 'fs';
import path from 'path';
import { ENVIRONMENTS } from './src/catchpointApi.js';
 
 
const dist = 'dist';
const src = 'src';
const assets = 'assets';
const internal = process.argv.includes('--internal');
 
await fs.rm(dist, { recursive: true, force: true });
await fs.mkdir(dist, { recursive: true });
 
console.log(`Copy file from ${src} to ${dist}`);
await fs.cp(src, dist, { recursive: true });
 
console.log('Clean...');
await fs.rm(path.join(dist, 'WebPageTestExportPlugin.js'));
 
console.log('Copy assets...');
await fs.cp(path.join(src, assets), dist, { recursive: true });
 
console.log(`Write ${internal ? 'internal' : 'store'} build config...`);
await fs.writeFile(
    path.join(dist, 'buildConfig.js'),
    `export const ENABLE_ENV_SWITCH = ${internal};\n`
);
 
if (internal) {
    const manifestPath = path.join(dist, 'manifest.json');
    const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf-8'));
    manifest.name = `${manifest.name} (Internal)`;
    manifest.host_permissions = Object.values(ENVIRONMENTS).map(
        (env) => `${new URL(env.apiBaseUrl).origin}/*`
    );
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
}
 
console.log('Preprocess completed.');
