// src/install.ts
import { $ } from "jsr:@david/dax@^0.45.0";

/**
 * ダウンロードした Neovim を `$HOME/.local/*` に配置。
 * `runCommand`（`$`）でシェルコマンドを実行し、エラーハンドリングを統一。
 */
export async function installNeovim(
  extractDir: string,
  home: string,
): Promise<void> {
  const binDir = `${home}/.local/bin`;
  const libDir = `${home}/.local/lib/nvim`;
  const shareDir = `${home}/.local/share/nvim`;

  // ディレクトリ作成
  await Deno.mkdir(binDir, { recursive: true });
  await Deno.mkdir(libDir, { recursive: true });
  await Deno.mkdir(shareDir, { recursive: true });

  // バイナリ
  await $`cp ${extractDir}/bin/nvim ${binDir}/nvim`;
  await $`chmod +x ${binDir}/nvim`;

  // parser
  const parserSrc = `${extractDir}/lib/nvim/parser`;
  const parserDst = `${libDir}/parser`;
  if (await Deno.stat(parserSrc).then(() => true).catch(() => false)) {
    await $`rm -rf ${parserDst}`;
    await $`cp -r ${parserSrc} ${parserDst}`;
  }

  // runtime
  const runtimeSrc = `${extractDir}/share/nvim/runtime`;
  const runtimeDst = `${shareDir}/runtime`;
  if (await Deno.stat(runtimeSrc).then(() => true).catch(() => false)) {
    await $`rm -rf ${runtimeDst}`;
    await $`cp -r ${runtimeSrc} ${runtimeDst}`;
  }
}
