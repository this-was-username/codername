export interface CodernameConfig {
    minify?: boolean;
    tracing?: boolean;
    async?: boolean;
}

export const defaultConfig: Required<CodernameConfig> = {
    minify: true,
    tracing: true,
    async: true,
};

export function resolveConfig(value: unknown): Required<CodernameConfig> {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
        throw new TypeError("codername.config.mts must default-export an object");
    }

    const config = { ...defaultConfig };
    for (const [key, option] of Object.entries(value)) {
        if (typeof option !== "boolean") {
            throw new TypeError(`Invalid codername.config.mts option "${key}": expected a boolean`);
        }

        switch (key) {
            case "minify":
                config.minify = option;
                break;
            case "tracing":
                config.tracing = option;
                break;
            case "async":
                config.async = option;
                break;
            default:
                throw new TypeError(`Unknown codername.config.mts option "${key}"`);
        }
    }

    return config;
}