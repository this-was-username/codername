import type { Plugin } from "esbuild";
import { installPromise } from "./polyfill.js";

export const asyncPolyfill = (): Plugin => ({
    name: "async-polyfill",
    setup(build) {
        const id = "async-polyfill";
        const options = build.initialOptions;
        options.inject = [...(options.inject ?? []), id];
        build.onResolve({ filter: /^async-polyfill$/ }, () => ({ path: id, namespace: id }));
        build.onLoad({ filter: /.*/, namespace: id }, () => ({
            contents: `(${installPromise.toString()})();`,
        }));
    },
});