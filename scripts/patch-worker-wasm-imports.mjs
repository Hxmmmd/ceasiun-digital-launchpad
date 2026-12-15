import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const handlerPath = join(
    process.cwd(),
    ".open-next",
    "server-functions",
    "default",
    "handler.mjs",
);

let handler;
try {
    handler = await readFile(handlerPath, "utf8");
} catch (error) {
    throw new Error(
        `Could not read the OpenNext Worker handler at ${handlerPath}. Run the Cloudflare build first.`,
        { cause: error },
    );
}

const wasmImports = new Set();
let rewrittenHandler = handler.replace(
    /(from\s*)(["'])([^"']+)(["'])/g,
    (statement, from, openingQuote, specifier, closingQuote) => {
        const normalizedSpecifier = specifier.replaceAll("\\", "/");
        const match = normalizedSpecifier.match(
            /(?:^|\/)server-functions\/default\/node_modules\/next\/dist\/compiled\/@vercel\/og\/(yoga|resvg)\.wasm\?module$/,
        );

        if (!match) return statement;

        wasmImports.add(match[1]);
        return `${from}${openingQuote}./node_modules/next/dist/compiled/@vercel/og/${match[1]}.wasm?module${closingQuote}`;
    },
);

// The generated server bundle contains CommonJS `require()` calls. Wrangler's
// normal bundler supplies this in its output, but the startup-limit mitigation
// uploads the handler as a lazy ES module, so provide the Worker-supported
// module-registry equivalent explicitly.
if (!rewrittenHandler.includes("const require = __createRequire(import.meta.url)")) {
    rewrittenHandler = `import { createRequire as __createRequire } from "node:module";\nconst require = __createRequire(import.meta.url);\n${rewrittenHandler}`;
}

if (wasmImports.size > 0) {
    await writeFile(handlerPath, rewrittenHandler, "utf8");
} else if (rewrittenHandler !== handler) {
    await writeFile(handlerPath, rewrittenHandler, "utf8");
}

console.log(
    `Prepared the lazy Worker handler: rewrote ${wasmImports.size} absolute Next.js @vercel/og WASM imports and supplied its CommonJS require bridge.`,
);
