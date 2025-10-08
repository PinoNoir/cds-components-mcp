import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import type { StoryMetadata, StoryDefinition, CodeExample } from "../types.js";

export class StoryParser {
  parseStory(filePath: string): StoryMetadata | null {
    try {
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const sourceFile = ts.createSourceFile(
        filePath,
        fileContent,
        ts.ScriptTarget.Latest,
        true
      );

      const componentName = this.extractComponentName(filePath);
      const stories = this.extractStories(sourceFile);

      return {
        componentName,
        filePath,
        stories,
      };
    } catch (error) {
      console.error(`Error parsing story ${filePath}:`, error);
      return null;
    }
  }

  extractExamplesFromStory(storyMetadata: StoryMetadata): CodeExample[] {
    return storyMetadata.stories.map((story) => ({
      title: story.name,
      code: story.code,
      language: "tsx",
      description: `${story.name} variant`,
    }));
  }

  private extractComponentName(filePath: string): string {
    // Extract from filename: Button.stories.tsx -> Button
    const filename = path.basename(filePath);
    const match = filename.match(/^(.+?)\.stories\.(tsx?|jsx?)$/);
    return match ? match[1] : filename;
  }

  private extractStories(sourceFile: ts.SourceFile): StoryDefinition[] {
    const stories: StoryDefinition[] = [];

    const visit = (node: ts.Node) => {
      // Look for variable declarations that might be stories
      if (ts.isVariableStatement(node)) {
        if (node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
          node.declarationList.declarations.forEach((decl) => {
            if (ts.isIdentifier(decl.name) && decl.initializer) {
              const name = decl.name.text;

              // Skip meta/default exports
              if (name === "default" || name === "meta") {
                return;
              }

              const code = decl.initializer.getText(sourceFile);
              const args = this.extractArgs(decl.initializer, sourceFile);

              stories.push({
                name,
                code,
                args,
              });
            }
          });
        }
      }

      ts.forEachChild(node, visit);
    };

    visit(sourceFile);
    return stories;
  }

  private extractArgs(
    node: ts.Node,
    sourceFile: ts.SourceFile
  ): Record<string, unknown> | undefined {
    const args: Record<string, unknown> = {};

    // Look for .args property in object literals
    const visit = (n: ts.Node) => {
      if (ts.isPropertyAssignment(n)) {
        const propName = n.name.getText(sourceFile);
        if (propName === "args" && ts.isObjectLiteralExpression(n.initializer)) {
          n.initializer.properties.forEach((prop) => {
            if (ts.isPropertyAssignment(prop)) {
              const key = prop.name.getText(sourceFile);
              const value = this.evaluateValue(prop.initializer, sourceFile);
              args[key] = value;
            }
          });
        }
      }
      ts.forEachChild(n, visit);
    };

    visit(node);
    return Object.keys(args).length > 0 ? args : undefined;
  }

  private evaluateValue(node: ts.Node, sourceFile: ts.SourceFile): unknown {
    if (ts.isStringLiteral(node)) {
      return node.text;
    } else if (ts.isNumericLiteral(node)) {
      return Number(node.text);
    } else if (node.kind === ts.SyntaxKind.TrueKeyword) {
      return true;
    } else if (node.kind === ts.SyntaxKind.FalseKeyword) {
      return false;
    } else if (node.kind === ts.SyntaxKind.NullKeyword) {
      return null;
    } else if (ts.isArrayLiteralExpression(node)) {
      return node.elements.map((el) => this.evaluateValue(el, sourceFile));
    } else if (ts.isObjectLiteralExpression(node)) {
      const obj: Record<string, unknown> = {};
      node.properties.forEach((prop) => {
        if (ts.isPropertyAssignment(prop)) {
          const key = prop.name.getText(sourceFile);
          obj[key] = this.evaluateValue(prop.initializer, sourceFile);
        }
      });
      return obj;
    }
    return node.getText(sourceFile);
  }

  findStoryFile(componentFilePath: string): string | null {
    const dir = path.dirname(componentFilePath);
    const basename = path.basename(componentFilePath, path.extname(componentFilePath));

    // Check common story file patterns
    const patterns = [
      `${basename}.stories.tsx`,
      `${basename}.stories.ts`,
      `${basename}.stories.jsx`,
      `${basename}.stories.js`,
    ];

    for (const pattern of patterns) {
      const storyPath = path.join(dir, pattern);
      if (fs.existsSync(storyPath)) {
        return storyPath;
      }
    }

    return null;
  }
}
