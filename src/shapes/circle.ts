import { choice } from '../utils/random.js';
import { api } from 'codername/api';
import type { SetBlockType } from './type.js';


export const generateCircle = (
    center: number[],
    radius: number,
    innerRadius: number,
    axis: "x" | "y" | "z",
    blockTypes: string[],
    setBlock: SetBlockType = api.setBlock,
) => {
    for (let x = -radius; x <= radius; x++) {
        for (let z = -radius; z <= radius; z++) {
            if (x * x + z * z <= radius * radius && x * x + z * z > innerRadius * innerRadius) {
                const coordinates = [...center];

                switch (axis) {
                    case "x":
                        coordinates[1] += x;
                        coordinates[2] += z;
                        break;

                    case "y":
                        coordinates[0] += x;
                        coordinates[2] += z;
                        break;

                    case "z":
                        coordinates[0] += x;
                        coordinates[1] += z;
                        break;
                }
                setBlock(
                    coordinates[0],
                    coordinates[1],
                    coordinates[2],
                    choice(blockTypes)
                );
            }
        }
    }
}