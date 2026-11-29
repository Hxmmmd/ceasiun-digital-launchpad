import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default {
    ...defineCloudflareConfig(),
    // This repository has both bun.lock and package-lock.json. Pin OpenNext to
    // the npm build script used by the project's deployment scripts.
    buildCommand: "npm run build",
};
