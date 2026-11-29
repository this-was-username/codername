import { api } from "codername/api";

export const onPlayerJoin: typeof globalThis.onPlayerJoin = (id) => {
    api.setClientOption(id, "middleTextUpper", "Welcome!");
}
