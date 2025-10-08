import fs from "node:fs";
import path from "node:path";
import type { DesignToken, TokenCollection } from "../types.js";

export class TokenParser {
  parseTokenFile(filePath: string): TokenCollection | null {
    try {
      const ext = path.extname(filePath);

      if (ext === ".json") {
        return this.parseJSONTokens(filePath);
      } else if (ext === ".ts" || ext === ".js") {
        return this.parseTSTokens(filePath);
      } else if (ext === ".css" || ext === ".scss") {
        return this.parseCSSTokens(filePath);
      }

      return null;
    } catch (error) {
      console.error(`Error parsing token file ${filePath}:`, error);
      return null;
    }
  }

  private parseJSONTokens(filePath: string): TokenCollection {
    const content = fs.readFileSync(filePath, "utf-8");
    const json = JSON.parse(content);
    const tokens: DesignToken[] = [];

    this.traverseTokenObject(json, [], tokens, filePath);

    return { filePath, tokens };
  }

  private parseTSTokens(filePath: string): TokenCollection {
    const content = fs.readFileSync(filePath, "utf-8");
    const tokens: DesignToken[] = [];

    // Simple regex-based extraction for TS/JS tokens
    // Look for export const/let/var declarations
    const exportPattern = /export\s+(?:const|let|var)\s+(\w+)\s*=\s*({[\s\S]*?});/g;
    let match;

    while ((match = exportPattern.exec(content)) !== null) {
      const tokenName = match[1];
      const tokenValue = match[2];

      try {
        // Try to parse as JSON object
        const parsed = JSON.parse(tokenValue);
        this.traverseTokenObject(parsed, [tokenName], tokens, filePath);
      } catch {
        // If not parseable, treat as single token
        tokens.push({
          name: tokenName,
          value: tokenValue,
          type: this.inferTokenType(tokenName),
          category: tokenName,
          path: [tokenName],
          description: undefined,
        });
      }
    }

    return { filePath, tokens };
  }

  private parseCSSTokens(filePath: string): TokenCollection {
    const content = fs.readFileSync(filePath, "utf-8");
    const tokens: DesignToken[] = [];

    // Extract CSS custom properties (variables)
    const cssVarPattern = /--([\w-]+):\s*([^;]+);/g;
    let match;

    while ((match = cssVarPattern.exec(content)) !== null) {
      const name = match[1];
      const value = match[2].trim();

      tokens.push({
        name,
        value,
        type: this.inferTokenType(name),
        category: this.extractCategoryFromName(name),
        path: [name],
        description: undefined,
      });
    }

    return { filePath, tokens };
  }

  private traverseTokenObject(
    obj: unknown,
    currentPath: string[],
    tokens: DesignToken[],
    filePath: string
  ): void {
    if (typeof obj !== "object" || obj === null) {
      return;
    }

    for (const [key, value] of Object.entries(obj)) {
      const newPath = [...currentPath, key];

      if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        // Check if this is a token definition or nested structure
        if (this.isTokenDefinition(value)) {
          tokens.push(this.createToken(key, value, newPath));
        } else {
          // Recurse into nested structure
          this.traverseTokenObject(value, newPath, tokens, filePath);
        }
      } else {
        // Primitive value is a token
        tokens.push({
          name: key,
          value: String(value),
          type: this.inferTokenType(key),
          category: currentPath[0] || "general",
          path: newPath,
          description: undefined,
        });
      }
    }
  }

  private isTokenDefinition(obj: unknown): boolean {
    if (typeof obj !== "object" || obj === null) {
      return false;
    }

    // Check if object has typical token properties like "value", "type", etc.
    const tokenKeys = ["value", "$value", "type", "$type"];
    return tokenKeys.some((key) => key in obj);
  }

  private createToken(
    name: string,
    definition: Record<string, unknown>,
    path: string[]
  ): DesignToken {
    const value = String(definition.value || definition.$value || "");
    const type = String(definition.type || definition.$type || this.inferTokenType(name));
    const description = String(definition.description || definition.$description || "");

    return {
      name,
      value,
      type: type as DesignToken["type"],
      category: path[0] || "general",
      path,
      description: description || undefined,
    };
  }

  private inferTokenType(name: string): DesignToken["type"] {
    const nameLower = name.toLowerCase();

    if (nameLower.includes("color") || nameLower.includes("bg") || nameLower.includes("text")) {
      return "color";
    }
    if (
      nameLower.includes("space") ||
      nameLower.includes("spacing") ||
      nameLower.includes("margin") ||
      nameLower.includes("padding")
    ) {
      return "spacing";
    }
    if (
      nameLower.includes("font") ||
      nameLower.includes("text") ||
      nameLower.includes("size")
    ) {
      return "typography";
    }
    if (
      nameLower.includes("border") ||
      nameLower.includes("radius") ||
      nameLower.includes("width")
    ) {
      return "border";
    }
    if (nameLower.includes("shadow") || nameLower.includes("elevation")) {
      return "shadow";
    }

    return "other";
  }

  private extractCategoryFromName(name: string): string {
    const parts = name.split("-");
    return parts[0] || "general";
  }
}
