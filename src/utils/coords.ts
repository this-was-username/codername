type CoordType = Coords | number[] | { x: number; y: number; z: number };

export class Coords {
    constructor(public readonly x: number, public readonly y: number, public readonly z: number) { };

    static from(coord: CoordType): Coords {
        if (coord instanceof Coords) {
            return new Coords(coord.x, coord.y, coord.z);
        }

        if (Array.isArray(coord)) {
            if (coord.length !== 3) {
                throw new Error("Coords array must have 3 elements.");
            }

            return new Coords(coord[0], coord[1], coord[2]);
        }

        return new Coords(coord.x, coord.y, coord.z);
    }

    relativeTo(coord: CoordType): Coords {
        const target = Coords.from(coord);

        return new Coords(
            this.x - target.x,
            this.y - target.y,
            this.z - target.z
        );
    }

    *[Symbol.iterator](): IterableIterator<number> {
        yield this.x;
        yield this.y;
        yield this.z;
    }
}

export class BlockCoords extends Coords {
    constructor(x: number, y: number, z: number) {
        if (
            !Number.isInteger(x) ||
            !Number.isInteger(y) ||
            !Number.isInteger(z)
        ) {
            throw new Error("Coords should be integer.");
        }

        super(x, y, z);
    }

    static override from(coord: CoordType): BlockCoords {
        const result = Coords.from(coord);

        return new BlockCoords(result.x, result.y, result.z);
    }

    override relativeTo(coord: CoordType): BlockCoords {
        const target = BlockCoords.from(coord);

        return new BlockCoords(
            this.x - target.x,
            this.y - target.y,
            this.z - target.z
        );
    }
}
