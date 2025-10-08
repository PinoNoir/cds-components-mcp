import fs from "node:fs";
import path from "node:path";

export class MDXParser {
  parseMDX(filePath: string): string {
    try {
      const content = fs.readFileSync(filePath, "utf-8");

      // Remove MDX imports and exports for cleaner documentation
      const cleaned = content
        .replace(/^import\s+.+$/gm, "")
        .replace(/^export\s+.+$/gm, "")
        .trim();

      return cleaned;
    } catch (error) {
      console.error(`Error parsing MDX file ${filePath}:`, error);
      return "";
    }
  }

  extractMetadata(filePath: string): Record<string, string> {
    const content = fs.readFileSync(filePath, "utf-8");
    const metadata: Record<string, string> = {};

    // Extract frontmatter (if present)
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (frontmatterMatch) {
      const frontmatter = frontmatterMatch[1];
      const lines = frontmatter.split("\n");

      for (const line of lines) {
        const match = line.match(/^(\w+):\s*(.+)$/);
        if (match) {
          metadata[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
        }
      }
    }

    // Extract title from first heading
    const titleMatch = content.match(/^#\s+(.+)$/m);
    if (titleMatch && !metadata.title) {
      metadata.title = titleMatch[1];
    }

    return metadata;
  }

  findDocsFile(componentFilePath: string): string | null {
    const dir = path.dirname(componentFilePath);
    const basename = path.basename(componentFilePath, path.extname(componentFilePath));

    // Check common docs file patterns
    const patterns = [
      `${basename}.mdx`,
      `${basename}.md`,
      `${basename}.docs.mdx`,
      `${basename}.docs.md`,
    ];

    for (const pattern of patterns) {
      const docsPath = path.join(dir, pattern);
      if (fs.existsSync(docsPath)) {
        return docsPath;
      }
    }

    // Also check for docs directory
    const docsDir = path.join(dir, "docs");
    if (fs.existsSync(docsDir)) {
      for (const pattern of patterns) {
        const docsPath = path.join(docsDir, pattern);
        if (fs.existsSync(docsPath)) {
          return docsPath;
        }
      }
    }

    return null;
  }
}
