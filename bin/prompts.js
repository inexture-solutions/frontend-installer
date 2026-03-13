import enquirer from "enquirer";
import path from "node:path";
import fs from "node:fs";
import chalk from "chalk";

const { Select, Input, Confirm } = enquirer;

export async function askPackageManager(choices) {
  const prompt = new Select({
    name: "packageManager",
    message: chalk.white("Choose a package manager:"),
    choices: choices.map((c) => c.label)
  });

  const selectedLabel = await prompt.run();
  const selected = choices.find((c) => c.label === selectedLabel);

  console.log(chalk.green(`✔ Package manager: ${selected.id}`));
  return selected.id;
}

export async function askInstallBun() {
  const prompt = new Confirm({
    name: "installBun",
    message: chalk.white("Bun is not installed. Install Bun now?"),
    initial: true
  });

  return await prompt.run();
}

export async function askInstallDependencies() {
  const prompt = new Confirm({
    name: "installDeps",
    message: chalk.white("Install dependencies now?"),
    initial: true
  });

  return await prompt.run();
}

export async function askInitGit() {
  const prompt = new Confirm({
    name: "initGit",
    message: chalk.white("Initialize a new git repository (git init)?"),
    initial: true
  });

  return await prompt.run();
}

export async function askVariant(framework, variants) {
  const prompt = new Select({
    name: "variant",
    message:
      framework === "React"
        ? chalk.white("Choose a React template:")
        : chalk.white("Choose a Vue template:"),
    choices: variants.map((v) => v.name)
  });

  const selectedName = await prompt.run();
  const selectedVariant = variants.find((v) => v.name === selectedName);

  console.log(chalk.green(`✔ Template selected: ${selectedVariant.name}`));
  return selectedVariant;
}

export async function askProjectName() {
  const prompt = new Input({
    name: "projectName",
    message: chalk.white("Project name:"),
    validate: (input) => {
      if (!input || !input.trim()) {
        return chalk.red("Project name is required.");
      }
      const targetDir = path.resolve(process.cwd(), input.trim());
      if (fs.existsSync(targetDir)) {
        return chalk.red(
          `Directory "${input.trim()}" already exists. Choose another name.`
        );
      }
      return true;
    }
  });

  const name = (await prompt.run()).trim();
  console.log(chalk.green(`✔ Project name: ${name}`));
  return name;
}

