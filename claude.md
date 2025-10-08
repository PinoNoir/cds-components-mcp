# CDS Components MCP Server - Project Guide

## Project Overview

**CDS Components MCP Server** is a Model Context Protocol (MCP) server that enables AI assistants to search, understand, and generate code using your component library and design system. It provides tools for component discovery, validation, and code generation.

**Tech Stack:**
- TypeScript (ES2022, Node16 modules)
- MCP SDK (@modelcontextprotocol/sdk)
- Octokit (GitHub API client)
- simple-git (Git operations)
- Zod (Schema validation)

**Purpose:** Bridge the gap between design systems and AI assistants, making component documentation queryable and actionable through MCP tools.

---

## Architecture

### System Flow
```
1. Repository Sync (repo-sync.ts)
   ↓
2. Component Indexing (indexer.ts + parsers/)
   ↓
3. Search Engine (search.ts)
   ↓
4. MCP Tools (index.ts)
```

### Core Components

#### 1. **Entry Point** (`src/index.ts`)
- **Responsibility:** MCP server setup, tool registration, request handling
- **Key Functions:**
  - `initialize()` - Sets up repo sync, indexer, and search engine
  - Tool request handlers for 5 main tools
- **Initialization Flow:**
  1. Load environment config
  2. Clone/update GitHub repository
  3. Index all components, stories, and tokens
  4. Create search engine with indexed data

#### 2. **Configuration** (`src/config.ts`)
- **Responsibility:** Environment variable management
- **Key Config:**
  - `REPO_OWNER` - GitHub organization/user
  - `REPO_NAME` - Design system repository name
  - `REPO_BRANCH` - Branch to sync (default: main)
  - `LOCAL_REPO_PATH` - Local clone location
  - `PACKAGES_PATH` - Comma-separated package directories

#### 3. **Repository Sync** (`src/repo-sync.ts`)
- **Class:** `GitHubDesignSystemSync`
- **Responsibility:** Clone and update design system repository
- **Methods:**
  - `cloneOrUpdate()` - Git clone or pull latest changes
  - Uses simple-git for Git operations
  - Falls back to temp directory if no local path specified

#### 4. **Indexer** (`src/indexer.ts`)
- **Class:** `DesignSystemIndexer`
- **Responsibility:** Orchestrate parsing of all file types
- **Output:** `IndexedData` containing components, stories, and tokens Maps
- **Flow:**
  1. Traverse specified package directories
  2. Delegate to specialized parsers based on file type
  3. Aggregate results into searchable data structure

#### 5. **Parsers** (`src/parsers/`)

##### `component.ts` - Component Parser
- **Parses:** `.tsx`, `.jsx` files
- **Extracts:**
  - Component name, props (via TypeScript AST)
  - JSDoc comments for descriptions
  - Exports, dependencies
  - Props with types, required/optional, defaults

##### `story.ts` - Storybook Parser
- **Parses:** `.stories.tsx`, `.stories.ts` files
- **Extracts:**
  - Story definitions and args
  - ArgTypes for prop documentation
  - Example code snippets

##### `tokens.ts` - Design Token Parser
- **Parses:** `.json`, `.ts`, `.js`, `.css`, `.scss` token files
- **Extracts:**
  - Token name, value, type (color, spacing, etc.)
  - Category and path hierarchy
  - Supports CSS custom properties and JSON structures

##### `mdx.ts` - Documentation Parser
- **Parses:** `.mdx`, `.md` files
- **Extracts:**
  - Component documentation
  - Usage examples
  - Links to related components

#### 6. **Search Engine** (`src/search.ts`)
- **Class:** `SearchEngine`
- **Responsibility:** Query indexed data with relevance scoring
- **Methods:**
  - `search(query, filter)` - Full-text search across components
  - `getComponentByName(name)` - Exact component lookup
  - `findSimilarComponents(requirements, type)` - Similarity matching
- **Search Strategies:**
  - Name matching (exact, partial)
  - Props matching (prop name, type)
  - Functionality matching (tags, description)
  - Relevance scoring based on match type

#### 7. **Type Definitions** (`src/types.ts`)
- **Key Interfaces:**
  - `ComponentMetadata` - Full component information
  - `PropDefinition` - Component prop schema
  - `DesignToken` - Design token structure
  - `StoryMetadata` - Storybook story data
  - `IndexedData` - Aggregated indexed information
  - `SearchResult` - Search query results

---

## File Structure

```
cds-components-mcp/
├── src/
│   ├── index.ts              # MCP server entry point, tool handlers
│   ├── config.ts             # Configuration management
│   ├── repo-sync.ts          # Git repository synchronization
│   ├── indexer.ts            # Orchestrates parsing across file types
│   ├── search.ts             # Search and similarity algorithms
│   ├── types.ts              # TypeScript interfaces and types
│   └── parsers/
│       ├── component.ts      # Parse .tsx/.jsx components
│       ├── story.ts          # Parse .stories.tsx/.ts files
│       ├── tokens.ts         # Parse design token files
│       └── mdx.ts            # Parse .mdx/.md documentation
├── dist/                     # Compiled JavaScript output
├── .env.example              # Environment variable template
├── package.json              # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
└── README.md                 # User documentation
```

---

## MCP Tools Available

### 1. **search_components**
**Purpose:** Find components by name, props, or functionality
- **Input:** `query` (string), `filterBy` (optional: "name" | "props" | "functionality" | "all")
- **Output:** List of matching components with names, paths, props, descriptions
- **Use Case:** "Find all button components" → Returns Button, IconButton, etc.

### 2. **get_component_details**
**Purpose:** Get complete documentation for a specific component
- **Input:** `componentName` (string)
- **Output:** Full component details including props table, examples, dependencies
- **Use Case:** "Get details for Button" → Returns props, usage examples, file path

### 3. **find_similar_components**
**Purpose:** Suggest alternatives based on requirements
- **Input:** `requirements` (string), `componentType` (optional string)
- **Output:** Ranked list of similar components
- **Use Case:** "Find components for displaying user profiles" → Returns Card, Avatar, UserProfile

### 4. **validate_component_usage**
**Purpose:** Validate props against component schema
- **Input:** `componentName` (string), `props` (object)
- **Output:** Validation status with errors and warnings
- **Use Case:** Check if `{variant: "primary", size: "large"}` is valid for Button

### 5. **generate_component_code**
**Purpose:** Generate boilerplate code with correct imports
- **Input:** `componentName` (string), `props` (array, optional), `includeStyles` (boolean, optional)
- **Output:** TypeScript/React code snippet
- **Use Case:** "Generate code for Button" → Returns import and usage example

---

## Data Flow

### Initialization (Startup)
1. **Load Config** → Environment variables parsed into `RepoConfig`
2. **Sync Repository** → `GitHubDesignSystemSync.cloneOrUpdate()`
3. **Index Components** → `DesignSystemIndexer.indexRepository()`
   - Walk file tree in `PACKAGES_PATH`
   - Parse components, stories, tokens, docs
   - Build `IndexedData` Maps
4. **Create Search Engine** → `SearchEngine` initialized with indexed data
5. **Server Ready** → MCP tools available for requests

### Request Handling (Runtime)
1. **Client Request** → MCP client calls tool (e.g., `search_components`)
2. **Validation** → Arguments validated against input schema
3. **Search/Query** → `SearchEngine` methods invoked
4. **Format Response** → Results formatted as markdown text
5. **Return to Client** → MCP response with content array

---

## Development Guidelines

### Building and Running

```bash
# Install dependencies
pnpm install

# Build TypeScript → dist/
pnpm build

# Watch mode for development
pnpm watch

# Run the server
node dist/index.js
```

### Configuration Setup

1. Copy `.env.example` to `.env`
2. Configure repository details:
   ```env
   REPO_OWNER=your-org
   REPO_NAME=your-design-system
   REPO_BRANCH=main
   PACKAGES_PATH=packages/components,packages/tokens
   ```

### Adding to Claude Desktop

Edit `~/.config/claude/claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "cds-components": {
      "command": "node",
      "args": ["/path/to/cds-components-mcp/dist/index.js"],
      "env": {
        "REPO_OWNER": "your-org",
        "REPO_NAME": "your-design-system",
        "REPO_BRANCH": "main",
        "PACKAGES_PATH": "packages/components,packages/tokens"
      }
    }
  }
}
```

---

## Common Patterns

### Adding a New Parser
1. Create `src/parsers/new-type.ts`
2. Implement parser function returning appropriate metadata type
3. Add to `DesignSystemIndexer` in `indexer.ts`
4. Update `IndexedData` interface in `types.ts` if needed

### Adding a New MCP Tool
1. Add tool definition to `ListToolsRequestSchema` handler in `index.ts`
2. Add case to `CallToolRequestSchema` handler
3. Implement logic using `searchEngine` or `indexer` data
4. Return formatted response with `content` array

### Extending Search Capabilities
- Modify `SearchEngine` class in `src/search.ts`
- Add new scoring methods for relevance ranking
- Implement filters in `SearchFilter` interface

---

## TypeScript Configuration

**Target:** ES2022
**Module:** Node16 (ESM)
**Strict Mode:** Enabled
**Output:** `dist/` directory with declarations and source maps

**Key Settings:**
- `noUnusedLocals: true` - Catch unused variables
- `noImplicitReturns: true` - Ensure all code paths return
- `declaration: true` - Generate .d.ts files
- `esModuleInterop: true` - CommonJS/ESM compatibility

---

## Dependencies

### Production
- `@modelcontextprotocol/sdk` - MCP server implementation
- `@octokit/rest` - GitHub API client
- `simple-git` - Git operations
- `zod` - Schema validation
- `typescript` - TypeScript compiler

### Development
- `@types/node` - Node.js type definitions

---

## Key Files to Know

| File | Purpose | When to Modify |
|------|---------|----------------|
| `src/index.ts` | MCP tools and server setup | Adding new tools or changing tool schemas |
| `src/search.ts` | Search and ranking logic | Improving search relevance |
| `src/indexer.ts` | Parser orchestration | Adding new file type support |
| `src/parsers/*.ts` | File parsing logic | Fixing parsing bugs or adding features |
| `src/types.ts` | Type definitions | Adding new data structures |
| `src/config.ts` | Configuration handling | Adding new environment variables |
| `src/repo-sync.ts` | Git synchronization | Changing sync behavior or adding auth |

---

## Troubleshooting

### Server Won't Start
- Check `.env` file exists and has correct values
- Verify `REPO_OWNER` and `REPO_NAME` are accessible
- Ensure GitHub repository is public or credentials are configured

### Components Not Indexed
- Verify `PACKAGES_PATH` points to correct directories
- Check file extensions match parsers (`.tsx`, `.stories.tsx`, etc.)
- Look for TypeScript parsing errors in console output

### Search Returns No Results
- Confirm indexing completed successfully (check console logs)
- Try broader search terms
- Use `get_component_details` with exact component name

---

## Future Enhancements

**Potential Areas for Expansion:**
- Cache indexed data to avoid re-indexing on every start
- Support private GitHub repositories with authentication
- Add fuzzy search and typo tolerance
- Support more documentation formats (Docusaurus, etc.)
- Add component dependency graph visualization
- Integrate with Figma for design-to-code mapping
- Support monorepo tools (Nx, Turborepo)

---

## License

ISC
