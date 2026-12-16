import { api } from "codername/api";
import { schematic, schematic_id } from "./schematic";
import { debug } from "codername/logging";

type SetBlockTask = {
    pos: number[],
    block: string,
}

const tasks: SetBlockTask[] = [];

// generate if it's first run
if (api.getLobbyDbValue("schematicGen") !== schematic_id) {
    schematic((x, y, z, block) => tasks.push({
        pos: [x, y, z],
        block: block,
    }));
}

const BLOCKS_PER_TICK = 16;
export const tick = () => {
    for (let i = 0; i < BLOCKS_PER_TICK && tasks.length !== 0; i++) {
        const task = tasks.shift()!;
        try {
            api.setBlock(...task.pos, task.block)
        } catch {
            // block doesn't exists
            debug("Failed to place " + task.block + " at " + task.pos);
            api.setBlock(...task.pos, "Glass")
        }
    }
}