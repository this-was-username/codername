import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as p from '@clack/prompts';

const name = await p.text({ message: 'Your codername project name:', defaultValue: 'my-app', placeholder: 'my-app' })
if (p.isCancel(name)) process.exit(0)

const root: string = path.resolve(name.trim())
if (fs.existsSync(root) && fs.readdirSync(root).length > 0) {
    p.cancel(`${name} is not empty`)
    process.exit(1)
}

const source = fileURLToPath(new URL(`../template/hello_world`, import.meta.url))
fs.cpSync(source, root, { recursive: true })

const filesToReplace = ["package.json", "README.md"];
for (const file of filesToReplace) {
    const filePath = path.join(root, file)
    const body = fs.readFileSync(filePath, 'utf8')
    fs.writeFileSync(filePath, body.replace("__NAME__", name))
}

p.outro(`Created project!
Open in VSCode and press Cmd/ctrl + shift + B
or run
cd "${name}" && npm install && npm run dev
to build`);