import type { RepoConfig } from "./types.js";
import path from "node:path";
import os from "node:os";

export class Config {
  private static config: RepoConfig;
  private static indexUrl?: string;
  private static cacheDir: string;

  static initialize(config: Partial<RepoConfig>, indexUrl?: string, cacheDir?: string): void {
    this.config = {
      owner: config.owner || "",
      repo: config.repo || "",
      localPath: config.localPath || path.join(os.tmpdir(), "super-design-system"),
      packagesPath: config.packagesPath || ["packages/components", "packages/tokens"],
      branch: config.branch || "main",
    };
    this.indexUrl = indexUrl;
    this.cacheDir = cacheDir || path.join(os.tmpdir(), ".sds-mcp-cache");
  }

  static get(): RepoConfig {
    if (!this.config) {
      throw new Error("Config not initialized. Call Config.initialize() first.");
    }
    return this.config;
  }

  static getIndexUrl(): string | undefined {
    return this.indexUrl;
  }

  static getCacheDir(): string {
    return this.cacheDir;
  }

  static getComponentsPath(): string {
    const config = this.get();
    return path.join(config.localPath, config.packagesPath?.[0] || "");
  }

  static getTokensPath(): string {
    const config = this.get();
    return path.join(config.localPath, config.packagesPath?.[1] || "");
  }

  static getRepoPath(): string {
    return this.get().localPath;
  }
}

// Environment-based config loader
export function loadConfigFromEnv(): Partial<RepoConfig> {
  return {
    owner: process.env.REPO_OWNER,
    repo: process.env.REPO_NAME,
    localPath: process.env.LOCAL_REPO_PATH,
    branch: process.env.REPO_BRANCH,
    packagesPath: process.env.PACKAGES_PATH?.split(","),
  };
}

export function getIndexUrlFromEnv(): string | undefined {
  return process.env.INDEX_URL;
}

export function getCacheDirFromEnv(): string | undefined {
  return process.env.CACHE_DIR;
}
