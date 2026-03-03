// src/extract.ts
import { extract } from "jsr:@std/archive@0.225.0/tar.ts";
import { withProgress } from "./progress.ts";

/**
 * tar.gz アーカイブを `cwd` に解凍。
 * `tar` コマンドに依存しないので Windows でも動作。
 */
export async function extractArchive(
  archivePath: string,
  cwd: string,
): Promise<void> {
  // tar アーカイブのサイズでプログレスバーを作る（任意）
  const stat = await Deno.stat(archivePath);
  await withProgress("Extracting archive", stat.size, async (bar) => {
    // `extract` は全体を一括で展開するので、バーは「開始→完了」だけ
    await extract(archivePath, { cwd });
    bar.value = stat.size;
  });
}
