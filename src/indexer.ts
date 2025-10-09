import fs from "node:fs";
import path from "node:path";
import { ComponentParser } from "./parsers/component.js";
import { StoryParser } from "./parsers/story.js";
import { TokenParser } from "./parsers/tokens.js";
import { MDXParser } from "./parsers/mdx.js";
import type { IndexedData } from "./types.js";
import { Config } from "./config.js";

export class DesignSystemIndexer {
  private componentParser: ComponentParser;
  private storyParser: StoryParser;
  private tokenParser: TokenParser;
  private mdxParser: MDXParser;
  private indexedData: IndexedData;

  constructor() {
    this.componentParser = new ComponentParser();
    this.storyParser = new StoryParser();
    this.tokenParser = new TokenParser();
    this.mdxParser = new MDXParser();
    this.indexedData = {
      components: new Map(),
      stories: new Map(),
      tokens: new Map(),
      lastUpdated: new Date(),
    };
  }

  async indexRepository(): Promise<IndexedData> {
    console.error("Starting repository indexing...");

    const repoPath = Config.getRepoPath();
    const packagesPath = Config.get().packagesPath || [];

    // Index components
    for (const packagePath of packagesPath) {
      const fullPath = path.join(repoPath, packagePath);
      if (fs.existsSync(fullPath)) {
        // Check if this is a UI/component package
        if (packagePath.includes("component") || packagePath.includes("-ui") || packagePath.includes("ui-")) {
          console.error(`Indexing components in: ${packagePath}`);
          await this.indexComponents(fullPath);
        }
        // Check if this is a tokens package
        else if (packagePath.includes("token") || packagePath.includes("tokens")) {
          console.error(`Indexing tokens in: ${packagePath}`);
          await this.indexTokens(fullPath);
        }
        // Check if this is a styles package
        else if (packagePath.includes("style") || packagePath.includes("styles")) {
          console.error(`Indexing styles/tokens in: ${packagePath}`);
          await this.indexTokens(fullPath); // Treat styles as tokens for now
        }
      }
    }

    this.indexedData.lastUpdated = new Date();
    console.error(
      `Indexing complete: ${this.indexedData.components.size} components, ${this.indexedData.tokens.size} tokens`
    );

    return this.indexedData;
  }

  private async indexComponents(componentsPath: string): Promise<void> {
    const componentFiles = this.findComponentFiles(componentsPath);

    for (const filePath of componentFiles) {
      try {
        // Parse component
        const componentMetadata = this.componentParser.parseComponent(filePath);
        if (!componentMetadata) continue;

        // Find and parse associated story file
        const storyPath = this.storyParser.findStoryFile(filePath);
        if (storyPath) {
          const storyMetadata = this.storyParser.parseStory(storyPath);
          if (storyMetadata) {
            // Add examples from stories to component metadata
            componentMetadata.examples =
              this.storyParser.extractExamplesFromStory(storyMetadata);
            componentMetadata.storyPath = storyPath;

            // Store story metadata
            this.indexedData.stories.set(componentMetadata.name, storyMetadata);
          }
        }

        // Find and parse associated docs file
        const docsPath = this.mdxParser.findDocsFile(filePath);
        if (docsPath) {
          const docsContent = this.mdxParser.parseMDX(docsPath);
          if (docsContent) {
            componentMetadata.docsPath = docsPath;
            // You could enhance component description with docs content
            if (!componentMetadata.description) {
              componentMetadata.description = docsContent.substring(0, 200);
            }
          }
        }

        // Store component metadata
        this.indexedData.components.set(componentMetadata.name, componentMetadata);
      } catch (error) {
        console.error(`Error indexing component ${filePath}:`, error);
      }
    }
  }

  private async indexTokens(tokensPath: string): Promise<void> {
    const tokenFiles = this.findTokenFiles(tokensPath);

    for (const filePath of tokenFiles) {
      try {
        const tokenCollection = this.tokenParser.parseTokenFile(filePath);
        if (!tokenCollection) continue;

        // Store each token individually
        for (const token of tokenCollection.tokens) {
          const key = token.path.join(".");
          this.indexedData.tokens.set(key, token);
        }
      } catch (error) {
        console.error(`Error indexing tokens ${filePath}:`, error);
      }
    }
  }

  private findComponentFiles(dir: string): string[] {
    const files: string[] = [];

    const traverse = (currentDir: string) => {
      if (!fs.existsSync(currentDir)) return;

      const entries = fs.readdirSync(currentDir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);

        if (entry.isDirectory()) {
          // Skip node_modules, dist, etc.
          if (
            !entry.name.startsWith(".") &&
            entry.name !== "node_modules" &&
            entry.name !== "dist" &&
            entry.name !== "build"
          ) {
            traverse(fullPath);
          }
        } else if (entry.isFile()) {
          // Match component files (tsx/jsx, but not stories, test, or spec files)
          if (
            (entry.name.endsWith(".tsx") || entry.name.endsWith(".jsx")) &&
            !entry.name.includes(".stories.") &&
            !entry.name.includes(".test.") &&
            !entry.name.includes(".spec.")
          ) {
            files.push(fullPath);
          }
        }
      }
    };

    traverse(dir);
    return files;
  }

  private findTokenFiles(dir: string): string[] {
    const files: string[] = [];

    const traverse = (currentDir: string) => {
      if (!fs.existsSync(currentDir)) return;

      const entries = fs.readdirSync(currentDir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);

        if (entry.isDirectory()) {
          if (
            !entry.name.startsWith(".") &&
            entry.name !== "node_modules" &&
            entry.name !== "dist" &&
            entry.name !== "build" &&
            entry.name !== "scripts"
          ) {
            traverse(fullPath);
          }
        } else if (entry.isFile()) {
          // Match token/style files - be more inclusive
          // Look for common token/style file extensions
          if (
            entry.name.endsWith(".json") ||
            entry.name.endsWith(".ts") ||
            entry.name.endsWith(".js") ||
            entry.name.endsWith(".css") ||
            entry.name.endsWith(".scss")
          ) {
            // Exclude test files, stories, build artifacts, and config files
            if (
              !entry.name.includes(".test.") &&
              !entry.name.includes(".spec.") &&
              !entry.name.includes(".stories.") &&
              !entry.name.includes(".config.") &&
              !entry.name.includes("eslintrc") &&
              !entry.name.includes("prettier") &&
              !entry.name.includes("stylelint") &&
              !entry.name.startsWith("_") && // Skip SCSS partials for now
              entry.name !== "package.json" &&
              entry.name !== "tsconfig.json" &&
              entry.name !== "build.js" &&
              entry.name !== "watch.js"
            ) {
              files.push(fullPath);
            }
          }
        }
      }
    };

    traverse(dir);
    return files;
  }

  getIndexedData(): IndexedData {
    return this.indexedData;
  }
}
