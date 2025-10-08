import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import type { ComponentMetadata, PropDefinition } from "../types.js";

export class ComponentParser {
  parseComponent(filePath: string): ComponentMetadata | null {
    try {
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const sourceFile = ts.createSourceFile(
        filePath,
        fileContent,
        ts.ScriptTarget.Latest,
        true
      );

      const componentName = this.extractComponentName(sourceFile, filePath);
      const props = this.extractProps(sourceFile);
      const description = this.extractDescription(sourceFile);
      const exports = this.extractExports(sourceFile);
      const dependencies = this.extractImports(sourceFile);
      const tags = this.extractTags(sourceFile);

      return {
        name: componentName,
        path: filePath,
        filePath,
        description,
        props,
        examples: [], // Will be populated by story parser
        category: this.inferCategory(filePath),
        tags,
        dependencies,
        exports,
      };
    } catch (error) {
      console.error(`Error parsing component ${filePath}:`, error);
      return null;
    }
  }

  private extractComponentName(sourceFile: ts.SourceFile, filePath: string): string {
    let componentName = path.basename(filePath, path.extname(filePath));

    // Look for default export function/const
    ts.forEachChild(sourceFile, (node) => {
      if (ts.canHaveModifiers(node)) {
        const modifiers = ts.getModifiers(node);
        if (modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
          if (ts.isFunctionDeclaration(node) && node.name) {
            componentName = node.name.text;
          } else if (ts.isVariableStatement(node)) {
            node.declarationList.declarations.forEach((decl) => {
              if (ts.isIdentifier(decl.name)) {
                componentName = decl.name.text;
              }
            });
          }
        }
      }
    });

    return componentName;
  }

  private extractProps(sourceFile: ts.SourceFile): PropDefinition[] {
    const props: PropDefinition[] = [];

    const visit = (node: ts.Node) => {
      // Look for interface or type declarations ending with "Props"
      if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
        const name = node.name.text;
        if (name.endsWith("Props")) {
          if (ts.isInterfaceDeclaration(node)) {
            node.members.forEach((member) => {
              if (ts.isPropertySignature(member) && member.name) {
                const propName = member.name.getText(sourceFile);
                const propType = member.type?.getText(sourceFile) || "unknown";
                const required = !member.questionToken;
                const description = this.extractJSDocComment(member);

                props.push({
                  name: propName,
                  type: propType,
                  required,
                  description,
                });
              }
            });
          } else if (
            ts.isTypeAliasDeclaration(node) &&
            node.type &&
            ts.isTypeLiteralNode(node.type)
          ) {
            node.type.members.forEach((member) => {
              if (ts.isPropertySignature(member) && member.name) {
                const propName = member.name.getText(sourceFile);
                const propType = member.type?.getText(sourceFile) || "unknown";
                const required = !member.questionToken;
                const description = this.extractJSDocComment(member);

                props.push({
                  name: propName,
                  type: propType,
                  required,
                  description,
                });
              }
            });
          }
        }
      }

      ts.forEachChild(node, visit);
    };

    visit(sourceFile);
    return props;
  }

  private extractDescription(sourceFile: ts.SourceFile): string {
    // Look for JSDoc comment on the component or file
    const comments = sourceFile.getFullText().match(/\/\*\*[\s\S]*?\*\//);
    if (comments && comments[0]) {
      return comments[0]
        .replace(/\/\*\*|\*\//g, "")
        .replace(/\n\s*\*\s?/g, "\n")
        .trim();
    }
    return "";
  }

  private extractJSDocComment(node: ts.Node): string | undefined {
    const fullText = node.getFullText();
    const match = fullText.match(/\/\*\*[\s\S]*?\*\//);
    if (match) {
      return match[0]
        .replace(/\/\*\*|\*\//g, "")
        .replace(/\n\s*\*\s?/g, " ")
        .trim();
    }
    return undefined;
  }

  private extractExports(sourceFile: ts.SourceFile): string[] {
    const exports: string[] = [];

    ts.forEachChild(sourceFile, (node) => {
      // Check if node has modifiers using type guards
      if (ts.canHaveModifiers(node)) {
        const modifiers = ts.getModifiers(node);
        if (modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
          if (ts.isFunctionDeclaration(node) && node.name) {
            exports.push(node.name.text);
          } else if (ts.isVariableStatement(node)) {
            node.declarationList.declarations.forEach((decl) => {
              if (ts.isIdentifier(decl.name)) {
                exports.push(decl.name.text);
              }
            });
          } else if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
            exports.push(node.name.text);
          }
        }
      }
    });

    return exports;
  }

  private extractImports(sourceFile: ts.SourceFile): string[] {
    const imports: string[] = [];

    ts.forEachChild(sourceFile, (node) => {
      if (ts.isImportDeclaration(node)) {
        const moduleSpecifier = node.moduleSpecifier;
        if (ts.isStringLiteral(moduleSpecifier)) {
          imports.push(moduleSpecifier.text);
        }
      }
    });

    return imports;
  }

  private extractTags(sourceFile: ts.SourceFile): string[] {
    const tags: string[] = [];
    const fullText = sourceFile.getFullText();

    // Extract @tags from JSDoc comments
    const tagMatches = fullText.matchAll(/@tag\s+(\w+)/g);
    for (const match of tagMatches) {
      tags.push(match[1]);
    }

    return tags;
  }

  private inferCategory(filePath: string): string {
    const pathLower = filePath.toLowerCase();

    if (pathLower.includes("button")) return "buttons";
    if (pathLower.includes("input") || pathLower.includes("form")) return "forms";
    if (pathLower.includes("modal") || pathLower.includes("dialog")) return "overlays";
    if (pathLower.includes("card")) return "content";
    if (pathLower.includes("layout") || pathLower.includes("grid")) return "layout";
    if (pathLower.includes("nav") || pathLower.includes("menu")) return "navigation";
    if (pathLower.includes("table")) return "data-display";

    return "general";
  }
}
