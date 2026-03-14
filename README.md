# giga-cli

CLI leve em Node.js para traduzir instrucoes em linguagem natural para comandos Git seguros.

## Objetivo do MVP

- Interpretar frases comuns em portugues.
- Converter para um conjunto controlado de comandos Git.
- Mostrar preview antes de executar.
- Suportar `--dry-run`.
- Preparar terreno para integracao futura com IA local via Ollama.

## Comandos suportados hoje

- criar branch
- trocar de branch
- listar branches
- ver status
- adicionar arquivos
- criar commit com mensagem
- sugerir mensagens de commit com IA local
- ver log resumido

## Exemplos

```bash
npm install
npm run dev -- "cria uma nova branch com nome teste-git"
npm run dev -- "status" --dry-run
npm run dev -- "faz um commit com mensagem \"feat: inicia cli\""
npm run dev -- "sugere commit"
```

## Ideia para a proxima fase

O projeto agora usa IA local de forma opcional em dois pontos:

1. sugerir mensagens de commit a partir do diff staged
2. atuar como fallback quando as regras locais nao reconhecerem a intencao

Mesmo com IA, a execucao continua presa a intents e comandos permitidos.

## Ollama

Instale e rode o Ollama localmente. Depois, baixe um modelo leve, por exemplo:

```bash
ollama pull qwen2.5:1.5b
```

Se quiser trocar o modelo:

```bash
GIGA_OLLAMA_MODEL=qwen2.5:1.5b npm run dev -- "sugere commit"
```
