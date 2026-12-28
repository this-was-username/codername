#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as p from '@clack/prompts';
import { styleText } from 'node:util';
import { execSync } from 'node:child_process'
import { commandExists } from './helper.js';

// Name
const name = await p.text({
    message: 'Your codername project name:',
    defaultValue: 'codername-project',
    placeholder: 'codername-project',
})
if (p.isCancel(name)) process.exit(0)

const root: string = path.resolve(name.trim())
if (fs.existsSync(root) && fs.readdirSync(root).length > 0) {
    p.cancel(`${name} is not empty`)
    process.exit(1)
}

// Copy templates
const source = fileURLToPath(new URL(`../template/hello_world`, import.meta.url))
fs.cpSync(source, root, { recursive: true })

const filesToReplace = ["package.json", "README.md"];
for (const file of filesToReplace) {
    const filePath = path.join(root, file)
    const body = fs.readFileSync(filePath, 'utf8')
    fs.writeFileSync(filePath, body.replace("__NAME__", name))
}

// choose package manager
let packageManager = "npm";
if (commandExists("pnpm")) {
    const input = await p.select({
        message: "You have pnpm. Do you want to use it?",
        options: [
            {
                value: "npm",
                hint: "Standard package manager"
            },
            {
                value: "pnpm",
                hint: "Modern package manager"
            },
        ]
    });
    if (p.isCancel(input)) process.exit(0);
    packageManager = input;
}

// npm i
let installed = true
p.log.step('Installing dependencies...')
try {
    execSync(`${packageManager} install`, { cwd: root, stdio: 'inherit' })
} catch {
    installed = false
    p.log.warn(`${packageManager} install failed. Please run it manually.`)
}

const command = installed
    ? `cd "${name}" && ${packageManager} run build && cat dist/worldCode.js`
    : `cd "${name}" && ${packageManager} install && ${packageManager} run build && cat dist/worldCode.js`

// result output
p.note(
    `Open in VSCode and press ${styleText('cyan', 'Cmd/ctrl + shift + B')} or run:
  ${styleText('yellow', command)}
to build`,
    'Next steps'
);

p.outro(styleText(['bold', 'green'], 'Done!'));
