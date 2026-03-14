#!/usr/bin/env node

import { runApp } from "./app.js";
import { printHelp } from "./help.js";

function parseArgs(argv: string[]): { input: string; dryRun: boolean } {
  const dryRun = argv.includes("--dry-run");
  const filteredArgs = argv.filter((arg) => arg !== "--dry-run");

  return {
    input: filteredArgs.join(" ").trim(),
    dryRun
  };
}

const { input, dryRun } = parseArgs(process.argv.slice(2));

if (!input || input === "--help" || input === "-h") {
  printHelp();
  process.exit(0);
}

const exitCode = runApp(input, { dryRun });
process.exit(exitCode);
