import "codername/callbacks";
import { api } from "codername/api";

import { sleep } from "codername/utils";
import { debug } from "codername/logging";
import { install } from "codername/modularizing";

import { logHello } from "./logHello.js";
import * as chat from "./chat.js";


logHello();
api.setClientOption(api.getPlayerIds()[0], "middleTextUpper", "middleTextUpper")

globalThis.onPlayerJoin = async (id) => {
    await sleep(1000);
    api.log(id, "hello world to log");
    debug("hello to debug log")
}

install(chat);
