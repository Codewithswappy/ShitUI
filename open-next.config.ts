import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

export default defineCloudflareConfig({
  // Serve prerendered pages from the build. Content changes ship with the next build.
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
