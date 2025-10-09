#!/usr/bin/env node

/**
 * Build Index Script
 *
 * This script generates a pre-built index.json file that can be published
 * to a CDN or GitHub releases for faster MCP server startup times.
 *
 * Usage:
 *   npm run build-index
 *
 * Environment variables (optional):
 *   OUTPUT_PATH - Where to write index.json (default: ./dist/index.json)
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config as dotenvConfig } from "dotenv";
import { Config, loadConfigFromEnv } from "./config.js";
import { GitHubDesignSystemSync } from "./repo-sync.js";
import { DesignSystemIndexer } from "./indexer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("Building component index...\n");

  // Load .env files from project root (.env.local overrides .env)
  const projectRoot = path.join(__dirname, "..");
  dotenvConfig({ path: path.join(projectRoot, ".env") });
  dotenvConfig({ path: path.join(projectRoot, ".env.local"), override: true });

  // Load configuration
  const envConfig = loadConfigFromEnv();
  Config.initialize(envConfig);

  const config = Config.get();
  console.log(`Repository: ${config.owner}/${config.repo}`);
  console.log(`Branch: ${config.branch}`);
  console.log(`Packages: ${config.packagesPath?.join(", ")}\n`);

  // Sync repository
  console.log("Syncing repository...");
  const repoSync = new GitHubDesignSystemSync();
  await repoSync.cloneOrUpdate();
  console.log("✓ Repository synced\n");

  // Index components
  console.log("Indexing components, stories, and tokens...");
  const indexer = new DesignSystemIndexer();
  const indexedData = await indexer.indexRepository();

  console.log(`✓ Found ${indexedData.components.size} components`);
  console.log(`✓ Found ${indexedData.stories.size} stories`);
  console.log(`✓ Found ${indexedData.tokens.size} tokens\n`);

  // Convert Maps to arrays for JSON serialization
  const serializable = {
    components: Array.from(indexedData.components.entries()),
    stories: Array.from(indexedData.stories.entries()),
    tokens: Array.from(indexedData.tokens.entries()),
    lastUpdated: indexedData.lastUpdated.toISOString(),
  };

  // Determine output path
  // __dirname will be dist/ when compiled, so we want dist/index.json
  const outputPath = process.env.OUTPUT_PATH || path.join(__dirname, "index.json");
  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  // Write to file
  await fs.writeFile(outputPath, JSON.stringify(serializable, null, 2));

  const stats = await fs.stat(outputPath);
  const sizeKB = (stats.size / 1024).toFixed(2);

  console.log(`✓ Index written to: ${outputPath}`);
  console.log(`✓ File size: ${sizeKB} KB\n`);
  console.log("Build complete! You can now publish this index to:");
  console.log("  - GitHub Releases");
  console.log("  - CDN (S3, CloudFront, etc.)");
  console.log("  - NPM package");
  console.log("\nUsers can then set INDEX_URL to point to the published location.");
}

main().catch((error) => {
  console.error("Build failed:", error);
  process.exit(1);
});
