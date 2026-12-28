import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as p from '@clack/prompts';
import { styleText } from 'node:util';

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

const source = fileURLToPath(new URL(`../template/hello_world`, import.meta.url))
fs.cpSync(source, root, { recursive: true })

const filesToReplace = ["package.json", "README.md"];
for (const file of filesToReplace) {
    const filePath = path.join(root, file)
    const body = fs.readFileSync(filePath, 'utf8')
    fs.writeFileSync(filePath, body.replace("__NAME__", name))
}

p.note(
    `Open in VSCode and press ${styleText('cyan', 'Cmd/ctrl + shift + B')} or run:
  ${styleText('yellow', `cd "${name}" && npm install && npm run dev`)}
to build`,
    'Next steps'
);

p.outro(styleText(['bold', 'green'], 'Done!'));
