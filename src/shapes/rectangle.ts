import { choice } from '../utils/random.js';
import { api } from 'codername/api';
import type { SetBlockType } from './type.js';

export const generateRectangle = (
    pos1: number[],
    pos2: number[],
    blockTypes: string[],
    setBlock: SetBlockType = api.setBlock,
) => {
    const min = pos1.map((v, i) => Math.min(v, pos2[i]));
    const max = pos1.map((v, i) => Math.max(v, pos2[i]));

    for (let x = min[0]; x <= max[0]; x++) {
        for (let y = min[1]; y <= max[1]; y++) {
            for (let z = min[2]; z <= max[2]; z++) {
                setBlock(x, y, z, choice(blockTypes));
            }
        }
    }
}