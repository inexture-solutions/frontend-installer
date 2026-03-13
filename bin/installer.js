#!/usr/bin/env node

import chalk from "chalk";
import ora from "ora";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { TEMPLATES } from "./templates.js";
import {
  askPackageManager,
  askVariant,
  askProjectName,
  askInstallDependencies,
  askInitGit,
  askInstallBun
} from "./prompts.js";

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
  console.log(chalk.dim("\n  Created by Prafulla Ranjan\n"));
}

function isCommandAvailable(command) {
  const result = spawnSync(command, ["--version"], {
    stdio: "ignore",
    shell: true
  });
  return result.status === 0;
}

function getPackageManagerCommand(pm) {
  switch (pm) {
    case "bun":
      return { cmd: "bun", args: ["install"] };
    case "pnpm":
      return { cmd: "pnpm", args: ["install"] };
    case "yarn":
      return { cmd: "yarn", args: [] };
    case "npm":
    default:
      return { cmd: "npm", args: ["install"] };
  }
}

async function installBunIfRequested() {
  if (!isCommandAvailable("npm")) {
    console.log(
      chalk.red(
        "npm is not available, so Bun cannot be installed automatically."
      )
    );
    console.log(chalk.dim("Install Bun manually: https://bun.sh/docs/installation"));
    return false;
  }

  const spinner = ora({
    text: "Installing Bun globally via npm...",
    color: "cyan"
  }).start();

  const exitCode = await runCommand("npm", ["install", "-g", "bun"], {});
  if (exitCode !== 0) {
    spinner.fail(chalk.red("Failed to install Bun via npm."));
    return false;
  }

  if (!isCommandAvailable("bun")) {
    spinner.fail(
      chalk.red("Bun install completed, but bun is still not on PATH.")
    );
    console.log(
      chalk.dim(
        "Try restarting your terminal, then run: bun --version"
      )
    );
    return false;
  }

  spinner.succeed(chalk.green("Bun installed."));
  return true;
}

function buildPackageManagerChoices(available) {
  const items = [
    { id: "bun", label: "bun (recommended)", available: available.bun },
    { id: "npm", label: "npm", available: available.npm },
    { id: "pnpm", label: "pnpm", available: available.pnpm },
    { id: "yarn", label: "yarn", available: available.yarn }
  ];

  return items
    .filter((i) => i.available || i.id === "bun")
    .map((i) => ({
      id: i.id,
      label: i.available ? i.label : `${i.label} ${chalk.dim("(not installed)")}`
    }));
}

async function runCommand(cmd, args, options) {
  return await new Promise((resolve) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true, ...options });
    child.on("close", (code) => resolve(code || 0));
  });
}

async function main() {
  printBanner();

  const available = {
    bun: isCommandAvailable("bun"),
    npm: isCommandAvailable("npm"),
    pnpm: isCommandAvailable("pnpm"),
    yarn: isCommandAvailable("yarn")
  };

  console.log(chalk.bold("Step 1/4: Choose package manager"));
  let pm = await askPackageManager(buildPackageManagerChoices(available));

  if (pm === "bun" && !available.bun) {
    const wantsInstall = await askInstallBun();
    if (wantsInstall) {
      const installed = await installBunIfRequested();
      if (!installed) {
        pm = await askPackageManager(
          buildPackageManagerChoices({
            ...available,
            bun: false
          }).filter((c) => c.id !== "bun")
        );
      }
    } else {
      pm = await askPackageManager(
        buildPackageManagerChoices({
          ...available,
          bun: false
        }).filter((c) => c.id !== "bun")
      );
    }
  }

  const framework = "React";
  const variants = TEMPLATES.React;

  if (!variants || variants.length === 0) {
    console.log(chalk.red("No templates configured."));
    process.exit(1);
  }

  console.log(chalk.bold("\nStep 2/4: Choose template"));
  const variant = await askVariant(framework, variants);

  console.log(chalk.bold("\nStep 3/4: Name your project"));
  const projectName = await askProjectName();

  const spinner = ora({
    text: `Cloning ${variant.name} into ${chalk.green(projectName)}...`,
    color: "cyan"
  }).start();

  const git = spawn("git", ["clone", variant.repo, projectName], {
    stdio: "inherit"
  });

  git.on("close", async (code) => {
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

    console.log(chalk.bold("\nStep 4/4: Optional setup"));

    const projectDir = path.join(process.cwd(), projectName);

    const shouldInstallDeps = await askInstallDependencies();
    if (shouldInstallDeps) {
      const installSpinner = ora({
        text: `Installing dependencies with ${pm}...`,
        color: "cyan"
      }).start();

      const { cmd, args } = getPackageManagerCommand(pm);
      const exitCode = await runCommand(cmd, args, { cwd: projectDir });
      if (exitCode !== 0) {
        installSpinner.fail(chalk.red("Dependency installation failed."));
        process.exit(exitCode);
      }
      installSpinner.succeed(chalk.green("Dependencies installed."));
    }

    const shouldInitGit = await askInitGit();
    if (shouldInitGit) {
      const gitInitSpinner = ora({
        text: "Initializing git repository...",
        color: "cyan"
      }).start();

      const exitCode = await runCommand("git", ["init"], { cwd: projectDir });
      if (exitCode !== 0) {
        gitInitSpinner.fail(chalk.red("git init failed (is git installed?)."));
      } else {
        gitInitSpinner.succeed(chalk.green("Git repository initialized."));
      }
    }

    console.log(
      chalk.greenBright(`\n✔ Your project is ready in "${projectName}".\n`)
    );
    console.log(chalk.white("Next steps:"));
    console.log(chalk.white(`  cd ${projectName}`));
    if (!shouldInstallDeps) {
      const installHint =
        pm === "yarn"
          ? "yarn"
          : `${pm} install`;
      console.log(chalk.white(`  ${installHint}`));
    }
    console.log(
      chalk.white(
        pm === "bun" ? "  bun dev" : pm === "pnpm" ? "  pnpm dev" : pm === "yarn" ? "  yarn dev" : "  npm run dev"
      )
    );
    console.log(
      chalk.dim("\nThank you for using Inexture Installer · Created by Prafulla Ranjan\n")
    );
  });
}

main().catch((err) => {
  console.error(chalk.red("Unexpected error:"), err);
  process.exit(1);
});

