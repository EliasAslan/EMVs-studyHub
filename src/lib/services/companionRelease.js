/**
 * The newest desktop companion release on GitHub (tags "companion-v…") and
 * its Windows installer. Public API, no token: 60 requests per hour and IP.
 */

export const RELEASES_API = 'https://api.github.com/repos/EliasAslan/StudyHub/releases?per_page=30';
export const RELEASES_PAGE = 'https://github.com/EliasAslan/StudyHub/releases';
export const TAG_PREFIX = 'companion-v';

/** Picks the newest published companion release and its installer. Pure. */
export function pickCompanionRelease(releases) {
  const list = (Array.isArray(releases) ? releases : []).filter(
    (r) => r && !r.draft && !r.prerelease && String(r.tag_name || '').startsWith(TAG_PREFIX),
  );
  list.sort((a, b) => String(b.published_at || '').localeCompare(String(a.published_at || '')));
  for (const r of list) {
    const assets = Array.isArray(r.assets) ? r.assets : [];
    const installer = assets.find((a) => /-setup\.exe$/i.test(a.name)) || assets.find((a) => /\.msi$/i.test(a.name));
    if (!installer) continue;
    return {
      version: String(r.tag_name).slice(TAG_PREFIX.length),
      url: installer.browser_download_url,
      name: installer.name,
      size: Number(installer.size) || 0,
      publishedAt: r.published_at || null,
      page: r.html_url || RELEASES_PAGE,
    };
  }
  return null;
}

export async function fetchCompanionRelease(fetchImpl = fetch) {
  const response = await fetchImpl(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } });
  if (!response.ok) throw new Error(`GitHub ${response.status}`);
  return pickCompanionRelease(await response.json());
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}
