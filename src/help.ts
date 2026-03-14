export function printHelp(): void {
  console.log("giga <instrucao em linguagem natural> [--dry-run]");
  console.log("");
  console.log("Exemplos:");
  console.log('  giga "cria uma nova branch com nome teste-git"');
  console.log('  giga "troca para a branch main"');
  console.log('  giga "status"');
  console.log('  giga "adiciona tudo"');
  console.log('  giga "faz um commit com mensagem \\"feat: inicia cli\\""');
  console.log('  giga "sugere commit"');
  console.log('  giga "log"');
  console.log("");
  console.log("IA local opcional:");
  console.log("  Configure GIGA_OLLAMA_MODEL para trocar o modelo.");
  console.log("  Exemplo: GIGA_OLLAMA_MODEL=qwen2.5:1.5b giga \"sugere commit\"");
}
