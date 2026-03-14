import { spawnSync } from "node:child_process";
import type { CommitSuggestionResult, Intent } from "./types.js";

type OllamaConfig = {
  model: string;
  binary: string;
};

type AiIntentPayload =
  | { intent: "branch.create"; branchName: string }
  | { intent: "branch.checkout"; branchName: string }
  | { intent: "branch.list" }
  | { intent: "status.show" }
  | { intent: "files.add"; files: string[] }
  | { intent: "commit.create"; message: string }
  | { intent: "commit.suggest" }
  | { intent: "log.show" }
  | { intent: "help.show" };

function getOllamaConfig(): OllamaConfig {
  return {
    model: process.env.GIGA_OLLAMA_MODEL ?? "qwen2.5:1.5b",
    binary: process.env.GIGA_OLLAMA_BIN ?? "ollama"
  };
}

function runOllama(prompt: string): { ok: true; output: string; model: string } | { ok: false; error: string } {
  const config = getOllamaConfig();
  const result = spawnSync(config.binary, ["run", config.model, prompt], {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 4
  });

  if (result.error) {
    return {
      ok: false,
      error: `Nao foi possivel executar ${config.binary}: ${result.error.message}`
    };
  }

  if (result.status !== 0) {
    return {
      ok: false,
      error: (result.stderr || "Falha ao consultar o Ollama.").trim()
    };
  }

  return {
    ok: true,
    output: (result.stdout || "").trim(),
    model: config.model
  };
}

function parseJsonBlock<T>(value: string): T | null {
  const fencedMatch = value.match(/```(?:json)?\s*([\s\S]+?)```/i);
  const candidate = fencedMatch?.[1] ?? value;

  try {
    return JSON.parse(candidate) as T;
  } catch {
    return null;
  }
}

function sanitizeFiles(files: unknown): string[] {
  if (!Array.isArray(files)) {
    return [];
  }

  return files.filter((file): file is string => typeof file === "string" && file.trim().length > 0);
}

function toIntent(payload: AiIntentPayload): Intent {
  switch (payload.intent) {
    case "branch.create":
      return { type: "branch.create", branchName: payload.branchName };
    case "branch.checkout":
      return { type: "branch.checkout", branchName: payload.branchName };
    case "branch.list":
      return { type: "branch.list" };
    case "status.show":
      return { type: "status.show" };
    case "files.add":
      return { type: "files.add", files: payload.files };
    case "commit.create":
      return { type: "commit.create", message: payload.message };
    case "commit.suggest":
      return { type: "commit.suggest" };
    case "log.show":
      return { type: "log.show" };
    case "help.show":
      return { type: "help.show" };
  }
}

export function detectIntentWithAi(rawInput: string): { intent: Intent; model: string } | null {
  const prompt = [
    "Voce converte instrucoes em portugues para intents Git seguras.",
    "Responda apenas JSON valido, sem explicacoes.",
    'Formato: {"intent":"...","branchName":"...","message":"...","files":["..."]}',
    "Intents permitidas: branch.create, branch.checkout, branch.list, status.show, files.add, commit.create, commit.suggest, log.show, help.show.",
    'Se nao tiver certeza, responda {"intent":"help.show"}.',
    `Instrucao: ${rawInput}`
  ].join("\n");

  const response = runOllama(prompt);

  if (!response.ok) {
    return null;
  }

  const payload = parseJsonBlock<Partial<AiIntentPayload>>(response.output);

  if (!payload?.intent || typeof payload.intent !== "string") {
    return null;
  }

  switch (payload.intent) {
    case "branch.create":
    case "branch.checkout":
      if (typeof payload.branchName !== "string" || payload.branchName.trim().length === 0) {
        return null;
      }
      return {
        intent: toIntent({
          intent: payload.intent,
          branchName: payload.branchName.trim()
        }),
        model: response.model
      };

    case "files.add":
      return {
        intent: toIntent({
          intent: "files.add",
          files: sanitizeFiles(payload.files)
        }),
        model: response.model
      };

    case "commit.create":
      if (typeof payload.message !== "string" || payload.message.trim().length === 0) {
        return null;
      }
      return {
        intent: toIntent({
          intent: "commit.create",
          message: payload.message.trim()
        }),
        model: response.model
      };

    case "branch.list":
    case "status.show":
    case "commit.suggest":
    case "log.show":
    case "help.show":
      return {
        intent: toIntent(payload as AiIntentPayload),
        model: response.model
      };

    default:
      return null;
  }
}

export function suggestCommitMessages(diff: string): CommitSuggestionResult | null {
  const prompt = [
    "Voce sugere mensagens de commit curtas e objetivas no padrao Conventional Commits.",
    "Responda apenas JSON valido no formato:",
    '{"suggestions":["mensagem 1","mensagem 2","mensagem 3"]}',
    "Gere exatamente 3 sugestoes curtas em ingles.",
    "Considere apenas o diff abaixo:",
    diff
  ].join("\n\n");

  const response = runOllama(prompt);

  if (!response.ok) {
    return null;
  }

  const payload = parseJsonBlock<{ suggestions?: unknown }>(response.output);

  if (!payload || !Array.isArray(payload.suggestions)) {
    return null;
  }

  const suggestions = payload.suggestions
    .filter((suggestion): suggestion is string => typeof suggestion === "string" && suggestion.trim().length > 0)
    .map((suggestion) => suggestion.trim())
    .slice(0, 3);

  if (suggestions.length === 0) {
    return null;
  }

  return {
    suggestions,
    model: response.model
  };
}
