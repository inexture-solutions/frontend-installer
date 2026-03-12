import enquirer from "enquirer";
import path from "node:path";
import fs from "node:fs";
import chalk from "chalk";

const { Select, Input } = enquirer;

export async function askFramework() {
  const prompt = new Select({
    name: "framework",
    message: chalk.white("Choose a framework:"),
    choices: ["React"]
  });

  const framework = await prompt.run();
  console.log(chalk.green(`✔ Framework selected: ${framework}`));
  return framework;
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

