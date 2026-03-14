import { spawnSync } from "node:child_process";
import type { GitCommandSpec } from "./types.js";

function formatCommand(args: string[]): string {
  return ["git", ...args]
    .map((part) => {
      if (/^[a-zA-Z0-9._/-]+$/.test(part)) {
        return part;
      }

      return JSON.stringify(part);
    })
    .join(" ");
}

export function printCommandPreview(command: GitCommandSpec): void {
  console.log(`> ${formatCommand(command.args)}`);
  console.log(command.description);
}

export function runGitCommand(command: GitCommandSpec): number {
  const result = spawnSync("git", command.args, {
    stdio: "inherit"
  });

  if (result.error) {
    console.error(`Erro ao executar git: ${result.error.message}`);
    return 1;
  }

  return result.status ?? 0;
}
