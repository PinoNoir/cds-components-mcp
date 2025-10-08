import { simpleGit, type SimpleGit } from "simple-git";
import fs from "node:fs";
import { Config } from "./config.js";

export class GitHubDesignSystemSync {
  private git: SimpleGit;

  constructor() {
    this.git = simpleGit();
  }

  async cloneOrUpdate(): Promise<void> {
    const config = Config.get();
    const repoUrl = `https://github.com/${config.owner}/${config.repo}.git`;
    const localPath = config.localPath;
    const branch = config.branch || "main";

    console.error(`Syncing repository: ${config.owner}/${config.repo}`);

    if (!fs.existsSync(localPath)) {
      // Clone repository
      console.error(`Cloning to ${localPath}...`);
      await this.git.clone(repoUrl, localPath, ["--depth", "1", "--branch", branch]);
      console.error("Clone complete");
    } else {
      // Pull latest changes
      console.error("Pulling latest changes...");
      await this.git.cwd(localPath).pull("origin", branch);
      console.error("Pull complete");
    }
  }

  async getLastCommitInfo(): Promise<{ hash: string; message: string; date: Date }> {
    const config = Config.get();
    const log = await this.git.cwd(config.localPath).log({ maxCount: 1 });

    return {
      hash: log.latest?.hash || "",
      message: log.latest?.message || "",
      date: log.latest?.date ? new Date(log.latest.date) : new Date(),
    };
  }

  async checkForUpdates(): Promise<boolean> {
    const config = Config.get();
    const localPath = config.localPath;

    if (!fs.existsSync(localPath)) {
      return true; // Needs initial clone
    }

    await this.git.cwd(localPath).fetch();
    const status = await this.git.cwd(localPath).status();

    return status.behind > 0;
  }
}
