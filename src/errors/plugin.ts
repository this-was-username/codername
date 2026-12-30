import {
    transformAsync,
    types as t,
    type NodePath,
    type PluginObject,
} from "@babel/core";
import type { Loader, Plugin } from "esbuild";

export type VirtualFileSystem = (
    path: string,
) => string | undefined | Promise<string | undefined>;

type TraceNamespace = "file" | "virtual";

const SOURCE_FILTER = /\.[cm]?[jt]sx?$/;
const RUNTIME_IMPORT = "__codername_trace_runtime__";
const RUNTIME_NAMESPACE = "codername-trace-runtime";
const RUNTIME_SOURCE = `
const __codernameTraceFrames = [];

export function __enter(name, file, pos) {
    const frame = { name, file, pos };
    __codernameTraceFrames.push(frame);
    return frame;
}

export function __catch(error) {
    const trace = __codernameTraceFrames
        .map((frame) => " at " + frame.name + " (" + frame.file + ":" + frame.pos + ")")
        .join("\\n");

    if (error !== null) {
        api.broadcastMessage([
            {
                str: String(error) + "\\n",
                style: {
                    color: "#ff9d87",
                    fontWeight: "700",
                }
            },
            {
                str: trace,
                style: {
                    color: "#ff9d87",
                    fontWeight: "400",
                }
            }
        ]);
    }
}

export function __exit() {
    __codernameTraceFrames.pop();
}
`;

const at = (node: t.Node): t.StringLiteral | undefined => {
    if (!node.loc) return undefined;

    return t.stringLiteral(
        `${node.loc.start.line}:${node.loc.start.column + 1}`,
    );
};

function nameOf(fn: NodePath<t.Function>): string {
    const { node, parent } = fn;

    if ("id" in node && t.isIdentifier(node.id)) {
        return node.id.name;
    }

    if ("key" in node && t.isIdentifier(node.key)) {
        return node.key.name;
    }

    if (
        t.isVariableDeclarator(parent) &&
        t.isIdentifier(parent.id)
    ) {
        return parent.id.name;
    }

    return "<anonymous>";
}

function loaderFor(path: string): Loader {
    const cleanPath = path.replace(/[?#].*$/, "");
    const ext = cleanPath
        .slice(cleanPath.lastIndexOf(".") + 1)
        .toLowerCase();

    switch (ext) {
        case "ts":
            return "ts";

        case "js":
            return "js";

        default:
            throw "Unknown file type: " + path;
    }
}

const isNodeModules = (path: string) =>
    /(^|[\\/])node_modules([\\/]|$)/.test(path);

const relativeToProjectRoot = (path: string, projectRoot: string): string => {
    const cleanPath = path.replace(/[?#].*$/, "").replace(/\\/g, "/");
    const cleanRoot = projectRoot.replace(/\\/g, "/").replace(/\/+$/, "");

    if (cleanPath === cleanRoot) {
        return "";
    }

    if (cleanPath.startsWith(cleanRoot + "/")) {
        return cleanPath.slice(cleanRoot.length + 1);
    }

    if (!cleanPath.startsWith("/") && !cleanRoot.startsWith("/")) {
        const pathParts = cleanPath.split("/").filter(Boolean);
        const rootParts = cleanRoot.split("/").filter(Boolean);
        let common = 0;

        while (
            common < pathParts.length &&
            common < rootParts.length &&
            pathParts[common] === rootParts[common]
        ) {
            common++;
        }

        return [
            ...rootParts.slice(common).map(() => ".."),
            ...pathParts.slice(common),
        ].join("/");
    }

    if (!cleanPath.startsWith("/") && cleanRoot.startsWith("/")) {
        return cleanPath.replace(/^\.?\//, "");
    }

    const pathParts = cleanPath.split("/").filter(Boolean);
    const rootParts = cleanRoot.split("/").filter(Boolean);
    let common = 0;

    while (
        common < pathParts.length &&
        common < rootParts.length &&
        pathParts[common] === rootParts[common]
    ) {
        common++;
    }

    return [
        ...rootParts.slice(common).map(() => ".."),
        ...pathParts.slice(common),
    ].join("/");
};

const instrument = (file: string, projectRoot: string) => (): PluginObject => ({
    visitor: {
        Function: {
            exit(fn: NodePath<t.Function>) {
                const { node } = fn;

                if (!node.loc || node.async || node.generator) {
                    return;
                }

                const start = at(node.body);
                if (!start) return;

                const frame = fn.scope.generateUidIdentifier("frame");
                const err = fn.scope.generateUidIdentifier("e");
                const name = nameOf(fn);

                fn.ensureBlock();

                const body = fn.get("body");
                if (!body.isBlockStatement()) return;

                const statements: NodePath<t.Statement>[] = [];

                body.traverse({
                    Function(p) {
                        p.skip();
                    },

                    Statement(p) {
                        if (!p.inList || !p.node.loc) return;
                        statements.push(p);
                    },
                });

                for (const statement of statements) {
                    const position = at(statement.node);
                    if (!position) continue;

                    statement.insertBefore(
                        t.expressionStatement(
                            t.assignmentExpression(
                                "=",
                                t.memberExpression(
                                    t.cloneNode(frame),
                                    t.identifier("pos"),
                                ),
                                position,
                            ),
                        ),
                    );
                }

                const call = (
                    callee: string,
                    args: t.Expression[] = [],
                ) =>
                    t.callExpression(t.identifier(callee), args);

                node.body = t.blockStatement(
                    [
                        t.variableDeclaration("const", [
                            t.variableDeclarator(
                                frame,
                                call("__enter", [
                                    t.stringLiteral(name),
                                    t.stringLiteral(relativeToProjectRoot(file, projectRoot)),
                                    start,
                                ]),
                            ),
                        ]),

                        t.tryStatement(
                            t.blockStatement(body.node.body),

                            t.catchClause(
                                err,
                                t.blockStatement([
                                    t.expressionStatement(
                                        call("__catch", [
                                            t.cloneNode(err),
                                        ]),
                                    ),
                                ]),
                            ),

                            t.blockStatement([
                                t.expressionStatement(
                                    call("__exit"),
                                ),
                            ]),
                        ),
                    ],
                    body.node.directives,
                );
            },
        },
    },
});

export function tracePlugin(
    vfs: VirtualFileSystem,
    runtimePath: string,
    sourceNamespace: TraceNamespace,
    projectRoot: string,
): Plugin {
    return {
        name: "trace",

        setup(build) {
            const inject = build.initialOptions.inject ?? [];

            if (!inject.includes(RUNTIME_IMPORT)) {
                build.initialOptions.inject = [
                    ...inject,
                    RUNTIME_IMPORT,
                ];
            }

            build.onResolve(
                { filter: /^__codername_trace_runtime__$/ },
                () => ({
                    path: runtimePath,
                    namespace: RUNTIME_NAMESPACE,
                }),
            );

            build.onLoad(
                {
                    filter: /.*/,
                    namespace: RUNTIME_NAMESPACE,
                },
                () => ({
                    contents: RUNTIME_SOURCE,
                    loader: "js",
                }),
            );

            build.onLoad(
                {
                    filter: SOURCE_FILTER,
                    namespace: sourceNamespace,
                },
                async (args) => {
                    if (isNodeModules(args.path)) {
                        return;
                    }

                    const source = await vfs(args.path);

                    if (source === undefined) {
                        return {
                            errors: [{
                                text: `File not found: ${args.path}`,
                            }],
                        };
                    }

                    const loader = loaderFor(args.path);
                    const parserPlugins: (
                        | "typescript"
                        | "jsx"
                        | "decorators-legacy"
                    )[] = [];

                    if (loader === "ts") {
                        parserPlugins.push(
                            "typescript",
                            "decorators-legacy",
                        );
                    }

                    const result = await transformAsync(source, {
                        filename: args.path,
                        babelrc: false,
                        configFile: false,
                        parserOpts: {
                            plugins: parserPlugins,
                        },
                        plugins: [
                            instrument(args.path, projectRoot),
                        ],
                        sourceMaps: "inline",
                    });

                    return {
                        contents: result?.code ?? source,
                        loader,
                    };
                },
            );
        },
    };
}
