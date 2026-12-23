export async function readReleaseManifest(manifestUrl, versionKey = 'versao', request = fetch) {
  const response = await request(manifestUrl, { cache: 'no-cache' });
  if (!response.ok) return null;

  const release = await response.json();
  if (!release?.url) return null;

  return { version: release[versionKey], url: release.url };
}
