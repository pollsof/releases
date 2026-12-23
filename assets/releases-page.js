import { readReleaseManifest } from './release-manifest.js';

async function showRelease(row) {
  const version = row.querySelector('[data-version]');
  const download = row.querySelector('.download-action');

  try {
    const release = await readReleaseManifest(row.dataset.manifest, row.dataset.versionKey);
    if (release) {
      version.hidden = release.version == null;
      if (!version.hidden) version.textContent = `Versão ${release.version}`;
      download.href = release.url;
      download.hidden = false;
      return;
    }
  } catch {
    // Each row shows the status of its own download.
  }

  version.textContent = 'Download indisponível no momento';
}

for (const row of document.querySelectorAll('[data-manifest]')) {
  void showRelease(row);
}
