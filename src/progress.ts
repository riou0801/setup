// src/progress.ts
import { ProgressBar } from "jsr:@std/cli/unstable-progress-bar";

/**
 * 単一の ProgressBar を作成し、`work` に渡す。
 * `work` はバーを更新できるように `ProgressBar` インスタンスを受け取る。
 */
export async function withProgress<T>(
  label: string,
  max: number,
  work: (bar: ProgressBar) => Promise<T>,
): Promise<T> {
  const bar = new ProgressBar({
    max,
    keepOpen: true,
    formatter: (fmt) => {
      const pct = Math.round((fmt.value / fmt.max) * 100);
      return `${fmt.progressBar} ${pct}% ${label}`;
    },
  });

  try {
    const result = await work(bar);
    bar.value = max; // 完了を明示
    return result;
  } finally {
    await bar.stop();
  }
}
