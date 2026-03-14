import { normalizeInput } from "./normalize.js";
import type { Intent } from "./types.js";

const BRANCH_NAME_PATTERN = /(?:nome\s+(?:de\s+)?)?([a-zA-Z0-9._/-]+)/;
const QUOTED_MESSAGE_PATTERN = /["']([^"']+)["']/;

function extractBranchName(input: string): string | null {
  const markerPatterns = [
    /(?:branch|ramo)\s+(?:com\s+)?nome\s+(?:de\s+)?([a-zA-Z0-9._/-]+)/,
    /(?:branch|ramo)\s+([a-zA-Z0-9._/-]+)/,
    /(?:para|na)\s+([a-zA-Z0-9._/-]+)$/
  ];

  for (const pattern of markerPatterns) {
    const match = input.match(pattern);
    const branchName = match?.[1]?.trim();

    if (branchName) {
      return branchName;
    }
  }

  const fallbackMatch = input.match(BRANCH_NAME_PATTERN);
  return fallbackMatch?.[1]?.trim() ?? null;
}

function extractCommitMessage(rawInput: string): string | null {
  const quotedMessage = rawInput.match(QUOTED_MESSAGE_PATTERN)?.[1]?.trim();

  if (quotedMessage) {
    return quotedMessage;
  }

  const plainMatch = rawInput.match(/(?:mensagem|commit)\s+(?:de\s+)?(.+)$/i)?.[1]?.trim();
  return plainMatch || null;
}

export function detectIntent(rawInput: string): Intent {
  const input = normalizeInput(rawInput);

  if (!input) {
    return { type: "help.show" };
  }

  if (input.includes("status")) {
    return { type: "status.show" };
  }

  if (
    input.includes("sugere commit") ||
    input.includes("sugerir commit") ||
    input.includes("sugestao de commit") ||
    input.includes("sugestão de commit")
  ) {
    return { type: "commit.suggest" };
  }

  if (input.includes("listar branch") || input.includes("lista branch") || input.includes("mostrar branches")) {
    return { type: "branch.list" };
  }

  if (
    input.includes("cria") && input.includes("branch") ||
    input.includes("criar branch") ||
    input.includes("nova branch") ||
    input.includes("novo ramo")
  ) {
    const branchName = extractBranchName(input);

    if (!branchName) {
      return { type: "help.show" };
    }

    return { type: "branch.create", branchName };
  }

  if (
    input.includes("troca para") ||
    input.includes("muda para") ||
    input.includes("checkout") ||
    input.includes("entra na branch")
  ) {
    const branchName = extractBranchName(input);

    if (!branchName) {
      return { type: "help.show" };
    }

    return { type: "branch.checkout", branchName };
  }

  if (input.startsWith("add ") || input.includes("adiciona ")) {
    if (input.includes("tudo") || input.includes("todos")) {
      return { type: "files.add", files: ["."] };
    }

    const files = rawInput
      .replace(/^.*?(add|adiciona)\s+/i, "")
      .split(/\s+/)
      .map((file) => file.trim())
      .filter(Boolean);

    return { type: "files.add", files: files.length > 0 ? files : ["."] };
  }

  if (input.includes("commit")) {
    const message = extractCommitMessage(rawInput);

    if (!message) {
      return { type: "help.show" };
    }

    return { type: "commit.create", message };
  }

  if (input.includes("log")) {
    return { type: "log.show" };
  }

  return { type: "help.show" };
}
