import type { } from "codername/callbacks";
import { api } from "codername/api";
import { install } from "codername/modularizing";

import { debug } from "codername/logging";
import { sleep } from "codername/async/time/sleep";

import * as chat from "./chat.js";

const showText = (id: string, text: string, ms: number, fontSize: number = 50) =>
    api.sendFlyingMiddleMessage(id, [{ str: text, style: { fontSize: `${fontSize}px`, color: "lime" } }], 0, ms)
const showBackground = (id: string, ms: number) =>
    api.sendFlyingMiddleMessage(id, [{ str: "💀", style: { fontSize: "200px" } }], 0, ms);

globalThis.onPlayerJoin = async (id) => {
    debug(`${api.getEntityName(id)} joined!`)
    api.setClientOption(id, "cameraTint", [0, 0, 0, 1]);

    showBackground(id, 1000);
    showText(id, "Welcome to codername!", 1000);

    await sleep(1100);
    for (let i = 0; i < 3; i++) {
        showBackground(id, 500);
        showText(id, "Ay!", 500, 70 + 20 * i);
        await sleep(600);
    }
    await sleep(1000);
    api.setClientOptionToDefault(id, "cameraTint");
}

install(chat);
