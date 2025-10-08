#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Config, loadConfigFromEnv } from "./config.js";
import { GitHubDesignSystemSync } from "./repo-sync.js";
import { DesignSystemIndexer } from "./indexer.js";
import { SearchEngine } from "./search.js";

// Global instances
let repoSync: GitHubDesignSystemSync;
let indexer: DesignSystemIndexer;
let searchEngine: SearchEngine;
let isInitialized = false;

// Initialize the system
async function initialize() {
  if (isInitialized) return;

  console.error("Initializing CDS Components MCP Server...");

  // Load configuration from environment
  const envConfig = loadConfigFromEnv();
  Config.initialize(envConfig);

  // Create instances
  repoSync = new GitHubDesignSystemSync();
  indexer = new DesignSystemIndexer();

  try {
    // Sync repository
    await repoSync.cloneOrUpdate();

    // Index components and tokens
    const indexedData = await indexer.indexRepository();

    // Create search engine
    searchEngine = new SearchEngine(indexedData);

    isInitialized = true;
    console.error("Initialization complete!");
  } catch (error) {
    console.error("Initialization failed:", error);
    throw error;
  }
}

// Create server instance
const server = new Server(
  {
    name: "cds-components-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "search_components",
        description: "Search for components by name, props, or functionality",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search query (component name, prop, or functionality)",
            },
            filterBy: {
              type: "string",
              enum: ["name", "props", "functionality", "all"],
              description: "Filter search results by specific criteria",
            },
          },
          required: ["query"],
        },
      },
      {
        name: "get_component_details",
        description: "Retrieve full documentation for a specific component",
        inputSchema: {
          type: "object",
          properties: {
            componentName: {
              type: "string",
              description: "Name of the component to retrieve details for",
            },
          },
          required: ["componentName"],
        },
      },
      {
        name: "find_similar_components",
        description: "Suggest alternative components based on requirements",
        inputSchema: {
          type: "object",
          properties: {
            requirements: {
              type: "string",
              description: "Description of component requirements or use case",
            },
            componentType: {
              type: "string",
              description: "Optional: Type or category of component (e.g., 'button', 'form', 'layout')",
            },
          },
          required: ["requirements"],
        },
      },
      {
        name: "validate_component_usage",
        description: "Check if props and patterns match library conventions",
        inputSchema: {
          type: "object",
          properties: {
            componentName: {
              type: "string",
              description: "Name of the component to validate",
            },
            props: {
              type: "object",
              description: "Props object to validate against component schema",
            },
          },
          required: ["componentName", "props"],
        },
      },
      {
        name: "generate_component_code",
        description: "Create boilerplate code for components with specified props and styles",
        inputSchema: {
          type: "object",
          properties: {
            componentName: {
              type: "string",
              description: "Name of the component to generate",
            },
            props: {
              type: "array",
              items: { type: "string" },
              description: "List of prop names for the component",
            },
            includeStyles: {
              type: "boolean",
              description: "Whether to include style templates",
            },
          },
          required: ["componentName"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  // Ensure system is initialized
  await initialize();

  if (!args || typeof args !== "object") {
    throw new Error("Invalid arguments");
  }

  switch (name) {
    case "search_components": {
      if (!("query" in args)) {
        throw new Error("Missing required argument: query");
      }
      const query = args.query as string;
      const filterBy = (args.filterBy as string) || "all";

      const results = searchEngine.search(query, {
        type: filterBy as "name" | "props" | "functionality" | "all",
      });

      const formattedResults = results
        .slice(0, 10)
        .map((result) => {
          if (result.type === "component") {
            const comp = result.data as import("./types.js").ComponentMetadata;
            return `**${comp.name}** (${comp.category})
Path: ${comp.path}
Props: ${comp.props.map((p) => p.name).join(", ")}
${comp.description}`;
          }
          return `${result.name}: ${result.path}`;
        })
        .join("\n\n");

      return {
        content: [
          {
            type: "text",
            text: `Found ${results.length} results for "${query}":\n\n${formattedResults || "No results found"}`,
          },
        ],
      };
    }

    case "get_component_details": {
      if (!("componentName" in args)) {
        throw new Error("Missing required argument: componentName");
      }
      const componentName = args.componentName as string;
      const component = searchEngine.getComponentByName(componentName);

      if (!component) {
        return {
          content: [
            {
              type: "text",
              text: `Component "${componentName}" not found. Try searching with search_components tool.`,
            },
          ],
        };
      }

      const propsTable = component.props
        .map((p) => `- **${p.name}**${p.required ? " (required)" : ""}: ${p.type}${p.description ? ` - ${p.description}` : ""}`)
        .join("\n");

      const examples = component.examples
        .map((ex) => `### ${ex.title}\n\`\`\`${ex.language}\n${ex.code}\n\`\`\``)
        .join("\n\n");

      return {
        content: [
          {
            type: "text",
            text: `# ${component.name}

${component.description}

**Category:** ${component.category}
**Path:** ${component.filePath}
${component.tags.length > 0 ? `**Tags:** ${component.tags.join(", ")}` : ""}

## Props

${propsTable || "No props documented"}

${examples ? `## Examples\n\n${examples}` : ""}

**Dependencies:** ${component.dependencies.join(", ") || "None"}`,
          },
        ],
      };
    }

    case "find_similar_components": {
      if (!("requirements" in args)) {
        throw new Error("Missing required argument: requirements");
      }
      const requirements = args.requirements as string;
      const componentType = (args.componentType as string) || undefined;

      const similar = searchEngine.findSimilarComponents(requirements, componentType);

      const formattedResults = similar
        .map((comp) => `**${comp.name}** - ${comp.description}\nCategory: ${comp.category}\nPath: ${comp.path}`)
        .join("\n\n");

      return {
        content: [
          {
            type: "text",
            text: `Found ${similar.length} similar components:\n\n${formattedResults || "No similar components found"}`,
          },
        ],
      };
    }

    case "validate_component_usage": {
      if (!("componentName" in args) || !("props" in args)) {
        throw new Error("Missing required arguments: componentName and props");
      }
      const componentName = args.componentName as string;
      const props = args.props as Record<string, unknown>;
      const component = searchEngine.getComponentByName(componentName);

      if (!component) {
        return {
          content: [
            {
              type: "text",
              text: `Component "${componentName}" not found.`,
            },
          ],
        };
      }

      // Validate props
      const errors: string[] = [];
      const warnings: string[] = [];

      // Check required props
      for (const propDef of component.props) {
        if (propDef.required && !(propDef.name in props)) {
          errors.push(`Missing required prop: ${propDef.name}`);
        }
      }

      // Check unknown props
      const validPropNames = new Set(component.props.map((p) => p.name));
      for (const propName of Object.keys(props)) {
        if (!validPropNames.has(propName)) {
          warnings.push(`Unknown prop: ${propName}`);
        }
      }

      const isValid = errors.length === 0;
      const status = isValid ? "✅ Valid" : "❌ Invalid";

      return {
        content: [
          {
            type: "text",
            text: `${status} - ${componentName} validation

${errors.length > 0 ? `**Errors:**\n${errors.map((e) => `- ${e}`).join("\n")}` : ""}

${warnings.length > 0 ? `**Warnings:**\n${warnings.map((w) => `- ${w}`).join("\n")}` : ""}

${isValid && warnings.length === 0 ? "All props are valid!" : ""}`,
          },
        ],
      };
    }

    case "generate_component_code": {
      if (!("componentName" in args)) {
        throw new Error("Missing required argument: componentName");
      }
      const componentName = args.componentName as string;
      const component = searchEngine.getComponentByName(componentName);

      if (!component) {
        return {
          content: [
            {
              type: "text",
              text: `Component "${componentName}" not found. Cannot generate code.`,
            },
          ],
        };
      }

      const propsList = component.props
        .map((p) => `${p.name}${p.required ? "" : "?"}`)
        .join(", ");

      const code = `import { ${componentName} } from '${component.path.replace(/^.*\/packages/, "@cds")}';

export default function Example() {
  return (
    <${componentName} ${propsList ? `${propsList}={...}` : ""} />
  );
}`;

      return {
        content: [
          {
            type: "text",
            text: `Generated boilerplate for **${componentName}**:

\`\`\`tsx
${code}
\`\`\`

**Available Props:**
${component.props.map((p) => `- ${p.name}${p.required ? " (required)" : ""}: ${p.type}`).join("\n")}`,
          },
        ],
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("CDS Components MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
