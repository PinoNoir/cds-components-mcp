# SDS Components MCP - Quick Setup Guide

## For Cursor

### Step 1: Locate Your MCP Config

Your MCP config is at: `~/.cursor/mcp.json` or `.cursor/mcp.json` in your project root

### Step 2: Add the Configuration

Copy the snippet from `MCP_CONFIG_SNIPPET.json` and add it to your existing `mcpServers` object:

```json
{
  "mcpServers": {
    "sds-components": {
      "command": "node",
      "args": [
        "/Users/nicholasj.pino/Desktop/cds-components-mcp/dist/index.js"
      ],
      "env": {
        "REPO_OWNER": "PinoNoir",
        "REPO_NAME": "super-design-system",
        "REPO_BRANCH": "main",
        "LOCAL_REPO_PATH": "/Users/nicholasj.pino/Desktop/super-design-system",
        "PACKAGES_PATH": "packages/sds-ui,packages/sds-tokens,packages/sds-styles"
      }
    }
    // ... your other MCP servers
  }
}
```

### Step 3: Restart Cursor

Restart Cursor to load the new MCP server.

### Step 4: Verify It's Working

In Cursor, start a conversation and try:
```
What components are available in the design system?
```

You should see Claude use the `search_components` tool.

---

## For VS Code (with Claude Code Extension)

### Step 1: Add to Workspace Settings

Create or edit `.vscode/settings.json` in your project:

```json
{
  "claude.mcpServers": {
    "sds-components": {
      "command": "node",
      "args": [
        "/Users/nicholasj.pino/Desktop/cds-components-mcp/dist/index.js"
      ],
      "env": {
        "REPO_OWNER": "PinoNoir",
        "REPO_NAME": "super-design-system",
        "REPO_BRANCH": "main",
        "LOCAL_REPO_PATH": "/Users/nicholasj.pino/Desktop/super-design-system",
        "PACKAGES_PATH": "packages/sds-ui,packages/sds-tokens,packages/sds-styles"
      }
    }
  }
}
```

### Step 2: Reload Window

Run command: `Developer: Reload Window`

---

## For Claude Desktop

### Step 1: Edit Config

Edit `~/.config/claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "sds-components": {
      "command": "node",
      "args": [
        "/Users/nicholasj.pino/Desktop/cds-components-mcp/dist/index.js"
      ],
      "env": {
        "REPO_OWNER": "PinoNoir",
        "REPO_NAME": "super-design-system",
        "REPO_BRANCH": "main",
        "LOCAL_REPO_PATH": "/Users/nicholasj.pino/Desktop/super-design-system",
        "PACKAGES_PATH": "packages/sds-ui,packages/sds-tokens,packages/sds-styles"
      }
    }
  }
}
```

### Step 2: Restart Claude Desktop

Completely quit and restart Claude Desktop.

> **Note:** Claude Desktop's Artifacts won't be able to render code using `@pinonoir/sds-ui` due to library limitations. Use in IDE for best results.

---

## Configuration Options

### Using Remote Index (Faster Startup)

If your team has published a pre-built index:

```json
{
  "env": {
    "INDEX_URL": "https://github.com/PinoNoir/sds-components-mcp/releases/latest/download/index.json"
  }
}
```

This skips local indexing for instant startup.

### Using Local Indexing Only

Current configuration uses local indexing with caching. Perfect for development.

---

## Troubleshooting

### Server Not Loading

1. Check that the MCP server is built:
   ```bash
   cd /Users/nicholasj.pino/Desktop/cds-components-mcp
   pnpm build
   ```

2. Verify the path in your config points to `dist/index.js`

3. Check IDE/Claude Desktop console for errors

### Components Not Found

1. Verify `LOCAL_REPO_PATH` points to your design system
2. Check `PACKAGES_PATH` matches your package directories
3. Look for parsing errors in terminal output

### Import Statements Wrong

Make sure `@pinonoir/sds-ui` is installed in your project:
```bash
npm install @pinonoir/sds-ui
# or
pnpm add @pinonoir/sds-ui
```

---

## Example Usage

Once configured, you can use prompts like:

```
Build a login form using the design system
```

```
Find all button components and show their variants
```

```
Generate code for a Card with Avatar and Button
```

```
Validate this Button usage: {variant: "primary", size: "lg"}
```

See [PROMPT_LIBRARY.md](./PROMPT_LIBRARY.md) for more examples.

---

## Per-Project Configuration

### Option 1: Project-Specific `.cursor/mcp.json`

Create `.cursor/mcp.json` in each project's root with the snippet above. This keeps configuration project-specific.

### Option 2: Global `~/.cursor/mcp.json`

Add to your global Cursor config to have it available in all projects.

### Recommendation

Use **per-project** configuration if:
- Different projects use different design systems
- You want explicit control per project

Use **global** configuration if:
- All projects use the same design system
- You want it always available
