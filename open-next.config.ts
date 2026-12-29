import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every page reads its content live from Neon, so there is no page cache to
// keep. Only the files made at build time (icons, share image, sitemap,
// robots) are served as they were built.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
