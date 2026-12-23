import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { readReleaseManifest } from '../assets/release-manifest.js';

const site = new URL('../', import.meta.url);

async function readLocalManifest(path, versionKey) {
  return readReleaseManifest(path, versionKey, async (requestPath, options) => {
    assert.equal(options.cache, 'no-cache');
    const contents = await readFile(new URL(requestPath, site), 'utf8');
    return new Response(contents);
  });
}

test('loads distinct API Local downloads from the current Linux and Windows manifests', async () => {
  const linux = await readLocalManifest('api/api.json');
  const windows = await readLocalManifest('api/winapi.json');

  assert.match(linux.url, /\/Api_\d+_\d+_\d+\.zip$/);
  assert.match(windows.url, /\/WinApi_\d+_\d+_\d+\.zip$/);
  assert.equal(linux.url.split('/').at(-1), `Api_${linux.version.replaceAll('.', '_')}.zip`);
  assert.equal(windows.url.split('/').at(-1), `WinApi_${windows.version.replaceAll('.', '_')}.zip`);
});

test('reads the stable Shop version and the Resume version from their respective formats', async () => {
  const shop = await readLocalManifest('shop/shop.json');
  const resume = await readLocalManifest('resume/version.json', 'version');

  assert.match(shop.url, new RegExp(`/shop-v${shop.version.replaceAll('.', '\\.')}/`));
  assert.match(resume.url, new RegExp(`/resume-v${resume.version.replaceAll('.', '\\.')}/`));
});

test('leaves a download unavailable when its manifest is missing or has no URL', async () => {
  const missing = await readReleaseManifest('api/api.json', 'versao', async () => new Response(null, { status: 404 }));
  const noUrl = await readReleaseManifest('api/api.json', 'versao', async () => Response.json({ versao: '1.2.3' }));

  assert.equal(missing, null);
  assert.equal(noUrl, null);
});

test('surfaces malformed manifest data to the page so it can display the unavailable state', async () => {
  await assert.rejects(
    readReleaseManifest('api/api.json', 'versao', async () => new Response('<html>')),
    SyntaxError,
  );
});
