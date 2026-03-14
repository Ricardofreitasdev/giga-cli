export type GitCommandSpec = {
  args: string[];
  description: string;
  needsConfirmation?: boolean;
};

export type Intent =
  | { type: "branch.create"; branchName: string }
  | { type: "branch.checkout"; branchName: string }
  | { type: "branch.list" }
  | { type: "status.show" }
  | { type: "files.add"; files: string[] }
  | { type: "commit.create"; message: string }
  | { type: "commit.suggest" }
  | { type: "log.show" }
  | { type: "help.show" };

export type CliOptions = {
  dryRun: boolean;
};

export type CommitSuggestionResult = {
  suggestions: string[];
  model: string;
};
