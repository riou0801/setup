// src/github.ts
export interface Asset {
  name: string;
  browser_download_url: string;
  size: number;
}
export interface Release {
  assets: Asset[];
}

/**
 * 最新リリース情報を取得（認証トークンがあればヘッダーに付与）。
 */
export async function fetchLatestRelease(
  repo: string,
  token?: string,
): Promise<Release> {
  const apiUrl = `https://api.github.com/repos/${repo}/releases/latest`;
  const headers = token ? { Authorization: `token ${token}` } : undefined;
  const resp = await fetch(apiUrl, { headers });
  if (!resp.ok) throw new Error(`GitHub API error: ${resp.status}`);
  return (await resp.json()) as Release;
}

/**
 * パターンにマッチするアセットを検索。
 */
export function findAsset(
  release: Release,
  pattern: string,
): Asset | undefined {
  return release.assets.find((a) => a.name === pattern);
}
