import { logHello } from "./logHello.js";
import * as chat from "./chat.js";
import { api } from "codername/api";
import { debug } from "codername/logging";
import "codername/callbacks";
import { install } from "codername/modularizing";
import * as timerCallback from "codername/async/time/callbacks";
import { sleep } from "codername/async/time/sleep";

logHello();
install(timerCallback);
api.setClientOption(api.getPlayerIds()[0], "middleTextUpper", "middleTextUpper")

globalThis.onPlayerJoin = async (id) => {
    await sleep(1000);
    api.log(id, "hello world to log");
    debug("hello to debug log")
}

globalThis.onPlayerChat = (...args) => chat.onPlayerChat(...args);
