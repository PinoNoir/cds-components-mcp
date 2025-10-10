# SDS Components MCP Server

An MCP (Model Context Protocol) server that enables AI assistants to search, understand, and generate code using your design system components.

## Features

- 🔍 **Component Search** - Find components by name, props, or functionality
- 📖 **Component Details** - Full documentation with props, examples, and dependencies
- 🎯 **Smart Suggestions** - Find similar components based on requirements
- ✅ **Prop Validation** - Verify component usage against schemas
- ⚡ **Code Generation** - Generate boilerplate with correct imports

## Quick Start

### Installation

```bash
pnpm install
pnpm build
```

### Configuration

Copy `.env.example` to `.env` and configure:

```env
REPO_OWNER=your-org
REPO_NAME=your-design-system
REPO_BRANCH=main
PACKAGES_PATH=packages/components,packages/tokens
LOCAL_REPO_PATH=/path/to/local/repo  # Optional
```

### Indexing Modes

The server supports two indexing approaches:

#### Remote Index (Team Use)
Fast startup using pre-built index from CDN/GitHub Releases:

```env
INDEX_URL=https://github.com/your-org/sds-mcp/releases/latest/download/index.json
```

**Benefits:** Instant startup, consistent across team, auto-updates via CI/CD

#### Local Indexing (Development)
Index from source with git-based caching:

```env
# Leave INDEX_URL empty
```

**Benefits:** Privacy, custom branches, offline support, fast re-indexing

The server automatically falls back to local indexing if remote fails.

---

## Setup Guide

### Recommended: IDE Integration

This MCP server is designed for **IDE usage** where your design system package is actually installed.

#### VS Code (with Claude Code Extension)

1. Install the Claude Code extension
2. Add to your workspace settings (`.vscode/settings.json`):

```json
{
  "claude.mcpServers": {
    "sds-components": {
      "command": "node",
      "args": ["/absolute/path/to/sds-components-mcp/dist/index.js"],
      "env": {
        "REPO_OWNER": "your-org",
        "REPO_NAME": "your-design-system",
        "LOCAL_REPO_PATH": "/absolute/path/to/design-system",
        "PACKAGES_PATH": "packages/sds-ui,packages/sds-tokens,packages/sds-styles"
      }
    }
  }
}
```

#### Cursor

Add to `~/.cursor/config.json`:

```json
{
  "mcpServers": {
    "sds-components": {
      "command": "node",
      "args": ["/absolute/path/to/sds-components-mcp/dist/index.js"],
      "env": {
        "REPO_OWNER": "your-org",
        "REPO_NAME": "your-design-system",
        "LOCAL_REPO_PATH": "/absolute/path/to/design-system"
      }
    }
  }
}
```

#### Windsurf

Add to MCP settings:

```json
{
  "mcpServers": {
    "sds-components": {
      "command": "node",
      "args": ["/absolute/path/to/sds-components-mcp/dist/index.js"],
      "env": {
        "REPO_OWNER": "your-org",
        "REPO_NAME": "your-design-system"
      }
    }
  }
}
```

### Alternative: Claude Desktop

Add to `~/.config/claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "sds-components": {
      "command": "node",
      "args": ["/absolute/path/to/sds-components-mcp/dist/index.js"],
      "env": {
        "INDEX_URL": "https://github.com/your-org/sds-mcp/releases/latest/download/index.json"
      }
    }
  }
}
```

> **⚠️ Important:** Claude Desktop's Artifacts feature has limited library support and won't be able to preview code using `@your-scope/your-package`. The MCP server works best in IDE environments where your packages are installed.

---

## Available Tools

### search_components

Find components by name, props, or functionality.

```
Find all form input components
Search for components with loading states
```

### get_component_details

Get full documentation for a specific component.

```
Get details for the Button component
Show me all props for DataTable
```

### find_similar_components

Discover alternatives based on requirements.

```
Find components for displaying user profiles
What components work for notifications?
```

### validate_component_usage

Validate props against component schemas.

```
Validate Button with {variant: "primary", size: "lg"}
Check if these Modal props are correct
```

### generate_component_code

Generate boilerplate with correct imports.

```
Generate code for a Button component
Create a form with Input and Button
```

---

## Usage Examples

### In Your IDE

**Discovering Components:**
```
You: "What components are available for building forms?"
Claude: *Uses search_components MCP tool*
Claude: "Found Form, Input, Select, Checkbox, Button..."
```

**Building Features:**
```
You: "Build a login form with email, password, and submit button"
Claude: *Uses get_component_details for Form, Input, Button*
Claude: *Generates code in your project file with correct imports*
```

**Generated Code:**
```tsx
import { Form, Input, Button } from '@pinonoir/sds-ui';

export default function LoginForm() {
  return (
    <Form onSubmit={handleSubmit}>
      <Input type="email" name="email" required />
      <Input type="password" name="password" required />
      <Button type="submit">Login</Button>
    </Form>
  );
}
```

**Validation:**
```
You: "Validate this Button usage"
Claude: *Uses validate_component_usage MCP tool*
Claude: "✅ Valid - all required props provided"
```

See [PROMPT_LIBRARY.md](./PROMPT_LIBRARY.md) for more examples.

---

## Publishing Pre-built Index

### GitHub Actions (Automated)

1. Configure repository variables in GitHub Settings:
   - `REPO_OWNER`, `REPO_NAME`, `REPO_BRANCH`, `PACKAGES_PATH`

2. The workflow `.github/workflows/publish-index.yml` automatically:
   - Builds index on push to main/develop
   - Publishes to GitHub Releases
   - Runs weekly to stay fresh

3. Team members use:
   ```env
   INDEX_URL=https://github.com/your-org/sds-mcp/releases/latest/download/index.json
   ```

### Manual Build

```bash
pnpm run build-index
# Creates dist/index.json
# Upload to CDN, S3, etc.
```

---

## Architecture

```
src/
├── index.ts          # MCP server + tool handlers
├── config.ts         # Configuration management
├── cache.ts          # Git-based caching
├── repo-sync.ts      # Repository synchronization
├── indexer.ts        # Parser orchestration
├── search.ts         # Search & ranking algorithms
└── parsers/
    ├── component.ts  # React/TypeScript components
    ├── story.ts      # Storybook stories
    ├── tokens.ts     # Design tokens
    └── mdx.ts        # Documentation
```

**Indexing Flow:**
1. Clone/update repository
2. Parse components (TypeScript AST for props/types)
3. Parse stories (Storybook examples)
4. Parse tokens (JSON/TS/CSS/SCSS)
5. Build searchable index
6. Cache by git commit hash

---

## Development

```bash
# Watch mode
pnpm watch

# Build
pnpm build

# Build index
pnpm run build-index
```

---

## Configuration Reference

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `REPO_OWNER` | Yes* | - | GitHub org/user |
| `REPO_NAME` | Yes* | - | Repository name |
| `REPO_BRANCH` | No | `main` | Branch to index |
| `PACKAGES_PATH` | No | `packages/components,packages/tokens` | Package paths |
| `LOCAL_REPO_PATH` | No | temp dir | Local repository path |
| `INDEX_URL` | No | - | Remote index URL |
| `CACHE_DIR` | No | temp dir | Cache directory |

\* Not required if using `INDEX_URL`

### Performance

| Mode | First Run | Cached | Network |
|------|-----------|--------|---------|
| **Remote Index** | ~2-5s | ~2-5s | Required |
| **Local (cached)** | ~30-60s | ~2-5s | Optional |
| **Local (fresh)** | ~30-60s | ~30-60s | Optional |

---

## Troubleshooting

**Components not found:**
- Verify `PACKAGES_PATH` points to correct directories
- Check file naming (`.tsx`, `.stories.tsx`, etc.)
- Review console output for parsing errors

**Index out of date:**
- Remote: GitHub Actions auto-rebuilds
- Local: Pull latest changes or clear cache

**Import errors in generated code:**
- Ensure design system package is installed in your project
- Verify package name matches published scope

**Claude Desktop Artifacts not rendering:**
- This is expected - Artifacts has limited library support
- Use in IDE instead where packages are installed

---

## Resources

- **[Prompt Library](./PROMPT_LIBRARY.md)** - Example prompts and workflows
- **[MCP Documentation](https://modelcontextprotocol.io/)** - Model Context Protocol spec
- **[Contributing](./CONTRIBUTING.md)** - Guidelines for contributions

---

## License

ISC
