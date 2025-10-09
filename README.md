# SDS Components MCP Server

An MCP (Model Context Protocol) server for your component library and design system, enabling AI assistants to search, understand, and generate code using your components.

## Features

- **Component Search**: Search by name, props, or functionality
- **Component Details**: Retrieve full documentation including props, examples, and dependencies
- **Similar Components**: Find alternatives based on requirements
- **Prop Validation**: Check if props match library conventions
- **Code Generation**: Generate boilerplate code with correct imports and props

## Architecture

```
src/
├── types.ts              # TypeScript interfaces
├── config.ts             # Configuration management
├── repo-sync.ts          # Git repository synchronization
├── parsers/
│   ├── component.ts      # Parse React/TypeScript components
│   ├── story.ts          # Parse Storybook stories
│   ├── tokens.ts         # Parse design tokens
│   └── mdx.ts           # Parse MDX documentation
├── indexer.ts           # Orchestrates all parsers
├── search.ts            # Search and similarity algorithms
└── index.ts             # MCP server entry point
```

## Installation

```bash
# Install dependencies
pnpm install

# Build the project
pnpm build
```

## Configuration

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Configure your repository settings:

```env
REPO_OWNER=your-org
REPO_NAME=your-design-system-repo
REPO_BRANCH=main
PACKAGES_PATH=packages/components,packages/tokens
```

### Hybrid Indexing Mode

This server supports two indexing modes:

#### 1. Remote Index (Recommended for Teams)

Use a pre-built index for faster startup times. Configure the `INDEX_URL` environment variable to point to a published index:

```env
INDEX_URL=https://github.com/your-org/sds-components-mcp/releases/latest/download/index.json
```

**Benefits:**
- Fast startup (no indexing required)
- Consistent across team members
- Automatic updates via GitHub Actions

#### 2. Local Indexing (Default)

If `INDEX_URL` is not set, the server will index your repository locally. Results are cached based on git commit hash for faster subsequent startups.

**Benefits:**
- Work with custom branches/forks
- No network dependency
- Full privacy

The server automatically falls back to local indexing if the remote index is unavailable.

## Usage

### Running the Server

```bash
node dist/index.js
```

### Configuring with Claude Desktop

Add to your Claude Desktop config (`~/.config/claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "sDS-components": {
      "command": "node",
      "args": ["/path/to/sDS-components-mcp/dist/index.js"],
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

## Available Tools

### 1. search_components

Search for components by name, props, or functionality.

**Arguments:**
- `query` (string, required): Search query
- `filterBy` (string, optional): Filter by "name", "props", "functionality", or "all"

**Example:**
```
Find all button components
```

### 2. get_component_details

Retrieve full documentation for a specific component.

**Arguments:**
- `componentName` (string, required): Name of the component

**Example:**
```
Get details for Button component
```

### 3. find_similar_components

Suggest alternative components based on requirements.

**Arguments:**
- `requirements` (string, required): Description of component requirements
- `componentType` (string, optional): Type or category filter

**Example:**
```
Find components for displaying user profiles
```

### 4. validate_component_usage

Check if props and patterns match library conventions.

**Arguments:**
- `componentName` (string, required): Component to validate
- `props` (object, required): Props object to validate

**Example:**
```
Validate Button usage with props {variant: "primary", size: "large"}
```

### 5. generate_component_code

Generate boilerplate code with correct imports and props.

**Arguments:**
- `componentName` (string, required): Component name
- `props` (array, optional): List of prop names
- `includeStyles` (boolean, optional): Include style templates

**Example:**
```
Generate code for Button component
```

## How It Works

1. **Repository Sync**: Clones or pulls your design system repository
2. **Indexing**: Parses all components, stories, tokens, and docs using TypeScript AST
3. **Search**: Uses relevance scoring to find matching components
4. **Tool Execution**: Returns formatted documentation and code snippets

## Supported File Types

- **Components**: `.tsx`, `.jsx`
- **Stories**: `.stories.tsx`, `.stories.ts`
- **Tokens**: `.json`, `.ts`, `.js`, `.css`, `.scss`
- **Documentation**: `.mdx`, `.md`

## Publishing Pre-built Index

To publish a pre-built index for your team:

### Option 1: GitHub Actions (Automated)

1. Configure repository variables in GitHub Settings:
   - `REPO_OWNER`: Your design system organization/user
   - `REPO_NAME`: Your design system repository name
   - `REPO_BRANCH`: Branch to index (default: main)
   - `PACKAGES_PATH`: Comma-separated package paths

2. The workflow (`.github/workflows/publish-index.yml`) will:
   - Run on push to main/develop
   - Run weekly to keep index fresh
   - Publish to GitHub Releases
   - Create both timestamped and "latest" releases

3. Team members can use:
   ```env
   INDEX_URL=https://github.com/your-org/sds-components-mcp/releases/latest/download/index.json
   ```

### Option 2: Manual Build

```bash
# Build the index locally
pnpm run build-index

# The index will be created at dist/index.json
# Upload to your preferred hosting (CDN, S3, etc.)
```

### Option 3: NPM Package

Publish the index as an NPM package:

```bash
# Build index
pnpm run build-index

# Create package.json for index
cat > dist/package.json << EOF
{
  "name": "@your-org/sds-index",
  "version": "1.0.0",
  "main": "index.json"
}
EOF

# Publish
cd dist && npm publish
```

## Development

```bash
# Watch mode for development
pnpm watch

# Build
pnpm build

# Build pre-built index
pnpm run build-index
```

## License

ISC
