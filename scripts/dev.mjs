import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const nextBin = fileURLToPath(
    new URL("../node_modules/next/dist/bin/next", import.meta.url),
);
process.env.BUSINESS_DATA_MODE ??= "demo";
const child = spawn(
    process.execPath,
    [nextBin, "dev", ...process.argv.slice(2)],
    { stdio: "inherit", env: process.env },
);
child.on("exit", (code, signal) => {
    if (signal) process.kill(process.pid, signal);
    else process.exit(code ?? 1);
});
