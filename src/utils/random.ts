export const randomInt = (min: number, max: number) => {
    const random = min + Math.floor(Math.random() * (max - min));
    return random;
}

export const choice = <T>(arr: T[]): T => {
    const randomIndex = Math.floor(randomInt(0, arr.length));
    return arr[randomIndex];
}
