
import { concat } from "./utils/concatCallbacks.js";

type Callback = (...args: any[]) => any;

const originals = new Map<string, Callback>();
const modules = new Map<string, Set<Callback>>();
const wrappers = new Map<string, Callback>();

export function install<T extends Record<string, Callback>>(module: T): void {
    for (const [name, callback] of Object.entries(module)) {
        const current = (globalThis as any)[name];

        if (!wrappers.has(name) && typeof current === "function") {
            originals.set(name, current);
        }

        const callbacks = modules.get(name) ?? new Set<Callback>();
        callbacks.add(callback);
        modules.set(name, callbacks);

        if (!wrappers.has(name)) {
            const wrapper = (...args: any[]) => {
                const allCallbacks = [
                    ...(modules.get(name) ?? []),
                    ...(originals.has(name) ? [originals.get(name)!] : [])
                ];

                return concat(args, ...allCallbacks);
            };

            wrappers.set(name, wrapper);
            (globalThis as any)[name] = wrapper;
        }
    }
}
