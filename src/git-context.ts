import { spawnSync } from "node:child_process";

function runGitCapture(args: string[]): { ok: true; stdout: string } | { ok: false; error: string } {
  const result = spawnSync("git", args, {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 4
  });

  if (result.error) {
    return {
      ok: false,
      error: result.error.message
    };
  }

  if (result.status !== 0) {
    return {
      ok: false,
      error: (result.stderr || "Falha ao executar git.").trim()
    };
  }

  return {
    ok: true,
    stdout: (result.stdout || "").trim()
  };
}

export function getStagedDiff(): { ok: true; diff: string } | { ok: false; error: string } {
  const repoCheck = runGitCapture(["rev-parse", "--is-inside-work-tree"]);

  if (!repoCheck.ok || repoCheck.stdout !== "true") {
    return {
      ok: false,
      error: "A pasta atual nao e um repositorio Git."
    };
  }

  const diffResult = runGitCapture(["diff", "--cached", "--minimal", "--no-color"]);

  if (!diffResult.ok) {
    return diffResult;
  }

  if (!diffResult.stdout) {
    return {
      ok: false,
      error: "Nao ha alteracoes staged para sugerir um commit."
    };
  }

  return {
    ok: true,
    diff: diffResult.stdout
  };
}
