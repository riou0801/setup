// src/download.ts
import { withProgress } from "./progress.ts";
import { Asset } from "./github.ts";
import { writeAll } from "jsr:@std/streams@1.0.23";

/**
 * アセットをストリームでダウンロードし、ProgressBar で表示。
 * 成功すると `destPath` にファイルが作成される。
 */
export async function downloadAsset(
  asset: Asset,
  destPath: string,
  token?: string,
): Promise<void> {
  const headers = token ? { Authorization: `token ${token}` } : undefined;
  const resp = await fetch(asset.browser_download_url, { headers });
  if (!resp.body) throw new Error("No response body");
  const total = Number(resp.headers.get("content-length") ?? "0");

  await withProgress(`Downloading ${asset.name}`, total, async (bar) => {
    const file = await Deno.open(destPath, { write: true, create: true });
    const reader = resp.body.getReader();
    let received = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      await writeAll(file, value);
      received += value.length;
      bar.value = received;
    }
    file.close();
  });
}
