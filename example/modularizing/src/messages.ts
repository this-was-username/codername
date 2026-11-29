import { api } from "codername/api";

export const onPlayerJoin: typeof globalThis.onPlayerJoin = (id) => {
    api.broadcastMessage(`${api.getEntityName(id)} joined!`);
}

export const onPlayerJump: typeof globalThis.onPlayerJump = (id) => {
    api.sendMessage(id, "wow you just jumped!");
}
