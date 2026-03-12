## installer

CLI to bootstrap Inexture frontend starter projects from the terminal.

### Install

The package is published as `@inexture/installer` on npm.

You don’t need to install it globally – just use `npx`:

```bash
npx @inexture/installer
```

> Make sure you have `git` and `node` installed.

### What it does

The installer guides you through a few simple steps:

1. **Choose a template**
   - React with Mantine
   - React with MUI
2. **Enter a project name**
3. The installer will:
   - `git clone` the selected template into a new folder with that name
   - remove the template’s `.git` folder so you start with a clean repo

At the end you’ll see instructions like:

```bash
cd your-project-name
npm install    # or bun install
npm run dev   # or bun dev
```

### Templates used

Currently the following public templates are used:

- React with Mantine: `https://github.com/inexture-solutions/quick-start-react-mantine.git`
- React with MUI: `https://github.com/inexture-solutions/quick-start-react-mui.git`

