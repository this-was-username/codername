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

### Pros
- Code splitting/Moduling - Are you writing everything in same file? Cooked.
- Minifying/Obfuscation - Fix length issue within 5 seconds.
- Type defenition
<!-- - State managing framework - Stop managing state with functions and variables manually. -->

### Cons
- Can take long time for small projects

## How to use
Try in [Codername Editor](https://codername.pages.dev/)!

or do you already have favourite editor?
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
Made by [this_was_username](https://youtube.com/@this_was_username) and contributers.
