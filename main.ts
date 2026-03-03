// main.ts
#!/usr/bin/env -S deno run -A

import { fetchLatestRelease, findAsset, Asset } from "./src/github.ts";
import { downloadAsset } from "./src/download.ts";
import { extractArchive } from "./src/extract.ts";
import { installNeovim } from "./src/install.ts";
import { withProgress } from "./src/progress.ts";

const HOME = Deno.env.get("HOME")!;
const TMP = await Deno.makeTempDir();

async function setupNvim(): Promise<void> {
  const REPO = "neovim/neovim";
  const PATTERN = "nvim-linux-x86_64.tar.gz";
  const archivePath = `${TMP}/${PATTERN}`;
  const extractDir = `${TMP}/nvim-linux-x86_64`;

  // 1️⃣ GitHub から最新リリース情報取得
  const release = await fetchLatestRelease(
    REPO,
    Deno.env.get("GITHUB_TOKEN"),
  );

  // 2️⃣ 目的アセット取得
  const asset = findAsset(release, PATTERN);
  if (!asset) throw new Error("Asset not found");

  // 3️⃣ ダウンロード
  await downloadAsset(asset, archivePath, Deno.env.get("GITHUB_TOKEN"));

  // 4️⃣ 解凍
  await extractArchive(archivePath, TMP);

  // 5️⃣ インストール
  await installNeovim(extractDir, HOME);
}

// -------------------------------------------------------------------
// CLI
// -------------------------------------------------------------------
const target = Deno.args[0];
try {
  switch (target) {
    case "nvim":
      await withProgress("Overall setup", 1, async () => {
        await setupNvim();
      });
      console.log("✅ Neovim setup completed.");
      break;
    default:
      console.error("Usage: deno run -A main.ts {nvim}");
      Deno.exit(1);
  }
} catch (e) {
  console.error("❌ Error:", e);
  Deno.exit(1);
} finally {
  // 一時ディレクトリを必ず削除
  await Deno.remove(TMP, { recursive: true });
}
