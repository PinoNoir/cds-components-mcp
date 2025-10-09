import fs from "node:fs/promises";
import path from "node:path";
import { simpleGit } from "simple-git";
import type { IndexedData } from "./types.js";

export class IndexCache {
  private cacheDir: string;

  constructor(cacheDir: string) {
    this.cacheDir = cacheDir;
  }

  /**
   * Get cache key based on git commit hash
   */
  async getCacheKey(repoPath: string): Promise<string | null> {
    try {
      const git = simpleGit(repoPath);
      const hash = await git.revparse(["HEAD"]);
      return hash.trim();
    } catch (error) {
      console.error("Failed to get git hash for cache key:", error);
      return null;
    }
  }

  /**
   * Get cached index data if available
   */
  async get(key: string): Promise<IndexedData | null> {
    try {
      const cachePath = path.join(this.cacheDir, `${key}.json`);
      const data = await fs.readFile(cachePath, "utf-8");
      const parsed = JSON.parse(data);

      // Reconstruct Maps from JSON arrays
      return {
        components: new Map(parsed.components),
        stories: new Map(parsed.stories),
        tokens: new Map(parsed.tokens),
        lastUpdated: new Date(parsed.lastUpdated),
      };
    } catch (error) {
      // Cache miss is expected, don't log error
      return null;
    }
  }

  /**
   * Save index data to cache
   */
  async set(key: string, data: IndexedData): Promise<void> {
    try {
      await fs.mkdir(this.cacheDir, { recursive: true });
      const cachePath = path.join(this.cacheDir, `${key}.json`);

      // Convert Maps to arrays for JSON serialization
      const serializable = {
        components: Array.from(data.components.entries()),
        stories: Array.from(data.stories.entries()),
        tokens: Array.from(data.tokens.entries()),
        lastUpdated: data.lastUpdated.toISOString(),
      };

      await fs.writeFile(cachePath, JSON.stringify(serializable, null, 2));
      console.error(`✓ Index cached with key: ${key.substring(0, 8)}`);
    } catch (error) {
      console.error("Failed to cache index:", error);
    }
  }

  /**
   * Clear all cached data
   */
  async clear(): Promise<void> {
    try {
      const files = await fs.readdir(this.cacheDir);
      await Promise.all(
        files.map((file) => fs.unlink(path.join(this.cacheDir, file)))
      );
      console.error("✓ Cache cleared");
    } catch (error) {
      // Directory might not exist, ignore
    }
  }
}
