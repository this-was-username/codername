import { SetBlockType, generateRectangle, generateCircle } from "codername/shapes";

export const schematic_id = "fdsaofafsdhsd";

export const schematic = (setBlock: SetBlockType) => {
    generateRectangle([0, 0, 0], [16, 0, 16], ["White Wool", "White Concrete"], setBlock);
}