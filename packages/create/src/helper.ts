import { execSync } from "node:child_process"

export const commandExists = (command: string): boolean => {
    try {
        execSync(`${command} --version`, { stdio: 'ignore' })
        return true
    } catch {
        return false
    }
}
