#!/usr/bin/env node

import chalk from "chalk";
import ora from "ora";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { TEMPLATES } from "./templates.js";
import { askFramework, askVariant, askProjectName } from "./prompts.js";

function printBanner() {
  const lines = [
    "_ _  _ ____ _  _ ___ _  _ ____ ____    _ _  _ ____ ___ ____ _    _    ____ ____ ",
    "| |\\ | |___  \\/   |  |  | |__/ |___    | |\\ | [__   |  |__| |    |    |___ |__/ ",
    "| | \\| |___ _/\\_  |  |__| |  \\ |___    | | \\| ___]  |  |  | |___ |___ |___ |  \\ ",
    "                                                                                "
  ];

  console.log();
  for (const line of lines) {
    console.log(chalk.cyanBright(line));
  }
  console.log(chalk.dim("\n  m4st3rai\n"));
}

async function main() {
  printBanner();

  console.log(chalk.bold("Step 1/3: Choose framework"));
  const framework = await askFramework();
  const variants = TEMPLATES[framework];

  if (!variants || variants.length === 0) {
    console.log(chalk.red(`No templates configured for ${framework}.`));
    process.exit(1);
  }

  console.log(chalk.bold("\nStep 2/3: Choose template"));
  const variant = await askVariant(framework, variants);

  console.log(chalk.bold("\nStep 3/3: Name your project"));
  const projectName = await askProjectName();

  const spinner = ora({
    text: `Cloning ${variant.name} into ${chalk.green(projectName)}...`,
    color: "cyan"
  }).start();

  const git = spawn("git", ["clone", variant.repo, projectName], {
    stdio: "inherit"
  });

  git.on("close", (code) => {
    if (code !== 0) {
      spinner.fail(chalk.red("Git clone failed."));
      console.error(
        chalk.red(
          "\nFailed to clone repository. Please check that git is installed."
        )
      );
      process.exit(code || 1);
    }

    spinner.succeed(chalk.green("Project created successfully."));

    const gitDir = path.join(process.cwd(), projectName, ".git");
    if (fs.existsSync(gitDir)) {
      try {
        fs.rmSync(gitDir, { recursive: true, force: true });
      } catch {
      }
    }

    console.log(
      chalk.greenBright(`\n✔ Your project is ready in "${projectName}".\n`)
    );
    console.log(chalk.white("Next steps:"));
    console.log(chalk.white(`  cd ${projectName}`));
    console.log(chalk.white("  npm install` or `bun install`"));
    console.log(chalk.white("  npm run dev` or `bun dev`"));
    console.log(
      chalk.dim("\nThank you for using Inexture Installer · Created by Prafulla Ranjan\n")
    );
  });
}

main().catch((err) => {
  console.error(chalk.red("Unexpected error:"), err);
  process.exit(1);
});

