import { detectIntentWithAi, suggestCommitMessages } from "./ai.js";
import { buildGitCommand } from "./commands.js";
import { getStagedDiff } from "./git-context.js";
import { printCommandPreview, runGitCommand } from "./git.js";
import { printHelp } from "./help.js";
import { detectIntent } from "./intents.js";
import type { CliOptions } from "./types.js";

export function runApp(input: string, options: CliOptions): number {
  let intent = detectIntent(input);

  if (intent.type === "help.show") {
    const aiResult = detectIntentWithAi(input);

    if (aiResult) {
      intent = aiResult.intent;
      console.log(`Interpretado com IA local (${aiResult.model}).`);
    }
  }

  if (intent.type === "commit.suggest") {
    const diffResult = getStagedDiff();

    if (!diffResult.ok) {
      console.error(diffResult.error);
      return 1;
    }

    const suggestionResult = suggestCommitMessages(diffResult.diff);

    if (!suggestionResult) {
      console.error("Nao foi possivel gerar sugestoes com IA local. Verifique se o Ollama esta instalado e ativo.");
      return 1;
    }

    console.log(`Sugestoes de commit (${suggestionResult.model}):`);

    suggestionResult.suggestions.forEach((suggestion, index) => {
      console.log(`${index + 1}. ${suggestion}`);
    });

    return 0;
  }

  const command = buildGitCommand(intent);

  if (!command) {
    printHelp();
    return 0;
  }

  printCommandPreview(command);

  if (options.dryRun) {
    return 0;
  }

  return runGitCommand(command);
}
