import type { GitCommandSpec, Intent } from "./types.js";

export function buildGitCommand(intent: Intent): GitCommandSpec | null {
  switch (intent.type) {
    case "branch.create":
      return {
        args: ["checkout", "-b", intent.branchName],
        description: `Criar e trocar para a branch "${intent.branchName}".`
      };

    case "branch.checkout":
      return {
        args: ["checkout", intent.branchName],
        description: `Trocar para a branch "${intent.branchName}".`
      };

    case "branch.list":
      return {
        args: ["branch", "--list"],
        description: "Listar as branches locais."
      };

    case "status.show":
      return {
        args: ["status", "--short", "--branch"],
        description: "Mostrar o status resumido do repositório."
      };

    case "files.add":
      return {
        args: ["add", ...intent.files],
        description: `Adicionar ${intent.files.join(", ")} à staging area.`
      };

    case "commit.create":
      return {
        args: ["commit", "-m", intent.message],
        description: `Criar commit com a mensagem "${intent.message}".`
      };

    case "commit.suggest":
      return null;

    case "log.show":
      return {
        args: ["log", "--oneline", "--decorate", "-10"],
        description: "Mostrar os 10 commits mais recentes."
      };

    case "help.show":
      return null;
  }
}
