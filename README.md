# Codername - The framework for bloxd.io coding
The #1 framework for bloxd code
## Why?
Writing the huge bloxd code directly will makes your headake. Why? Because there are lot of things to do.
e.g.
- Minifying
- Organizing
- Trying
- State management (in development)
Those are built-in in the framework.

### Comparation
With codername:
```ts
import { sleep } from "codername/async/time/sleep";
import { api } from "codername/api";

globalThis.onPlayerClick = async (id) => {
    for (let i = 3; i > 0; i--) {
        api.setClientOption(id, "middleTextUpper", `${i}`);
        await sleep(1000);
        if (!api.checkValid(id)) return;
    }
    api.setClientOption(id, "middleTextUpper", "GO!");
    await sleep(1000);
    if (!api.checkValid(id)) return;
    api.setClientOptionToDefault(id, "middleTextUpper");
}
```
Vanilla:
```ts
const animations = {};
const doneAnimationSteps = {};

onPlayerClick = (id) => {
    animations[id] = api.now();
    doneAnimationSteps[id] = null;
}

tick = () => {
    for (const id of Object.keys(animations)) {
        if (!api.checkValid(id)) {
            delete animations[id];
            continue;
        }
        const elapsed = api.now() - animations[id];

        let step;
        let text;

        if (elapsed < 1000) {
            step = 3;
            text = "3";
        } else if (elapsed < 2000) {
            step = 2;
            text = "2";
        } else if (elapsed < 3000) {
            step = 1;
            text = "1";
        } else if (elapsed < 4000) {
            step = 0;
            text = "GO!";
        } else {
            api.setClientOptionToDefault(id, "middleTextUpper");
            delete animations[id];
            delete doneAnimationSteps[id];
            continue;
        }

        if (doneAnimationSteps[id] !== step) {
            api.setClientOption(id, "middleTextUpper", text);
            doneAnimationSteps[id] = step;
        }
    }
}
```

### Pros
- Code splitting/Moduling - Are you writing everything in same file? Cooked.
- Minifying/Obfuscation - Fix length issue within 5 seconds.
- Type defenition
- Async support
<!-- - State managing framework - Stop managing state with functions and variables manually. -->

### Cons
- Can take long time for small projects

## How to use
Try in [Codername Editor](https://codername.pages.dev/) in your browser!

or use on your favourite editor?
1. Install nodejs
2. Run:
```shell
npm create codername@latest
```

### Build configuration
Create `codername.config.mts` in your project root to configure builds:

```ts
import type { CodernameConfig } from "codername/config";

export default {
    minify: true,
    tracing: true,
    async: true,
} satisfies CodernameConfig;
```

All options are optional and default to `true`. Set `minify`, `tracing`, or `async` to `false` to disable minification, traceback instrumentation, or the async Promise polyfill.

## Credit
Made by [this_was_username](https://youtube.com/@this_was_username), imuimu and contributers.
