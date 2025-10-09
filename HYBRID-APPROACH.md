# Hybrid Index Approach - Implementation Summary

## Overview

The SDS Components MCP Server now supports a hybrid indexing approach that combines the benefits of both remote pre-built indexes and local indexing.

## How It Works

### Initialization Flow

```
1. Server starts
   ↓
2. Check INDEX_URL environment variable
   ↓
3. If INDEX_URL is set:
   ├─→ Try to fetch remote index
   ├─→ If successful: Use remote index ✓
   └─→ If failed: Fall back to local indexing
   ↓
4. If INDEX_URL not set OR remote fetch failed:
   ├─→ Clone/update repository
   ├─→ Check cache (based on git commit hash)
   ├─→ If cache hit: Use cached index ✓
   └─→ If cache miss: Index from scratch & cache result
```

## Files Created/Modified

### New Files
- **src/cache.ts**: Local index caching system using git commit hashes
- **scripts/build-index.ts**: Script to generate pre-built index.json files
- **.github/workflows/publish-index.yml**: GitHub Actions workflow for automated index publishing

### Modified Files
- **src/config.ts**: Added INDEX_URL and CACHE_DIR configuration
- **src/index.ts**: Implemented hybrid fetch logic with fallback
- **.env.example**: Added INDEX_URL and CACHE_DIR variables
- **package.json**: Added `build-index` npm script
- **README.md**: Added documentation for hybrid approach

## Usage Modes

### Mode 1: Remote Index (Team/Production)

**Setup:**
```env
INDEX_URL=https://github.com/your-org/sds-components-mcp/releases/latest/download/index.json
```

**Benefits:**
- ⚡ Instant startup (no indexing)
- 🤝 Consistent across team
- 🔄 Auto-updated via CI/CD
- 📦 Lower resource usage

**Best For:**
- Team environments
- Production deployments
- Users who don't modify the design system

---

### Mode 2: Local Indexing with Cache (Development)

**Setup:**
```env
# Leave INDEX_URL empty or unset
```

**Benefits:**
- 🔒 Full privacy (no network calls)
- 🌿 Work with custom branches
- 🛠️ Development flexibility
- ⚡ Fast re-indexing (cached by git hash)

**Best For:**
- Design system developers
- Custom forks/branches
- Offline development

## Publishing Strategies

### Strategy 1: GitHub Releases (Recommended)

The included GitHub Actions workflow automatically:
1. Builds index on push to main/develop
2. Creates timestamped releases
3. Updates "latest" release
4. Runs weekly to keep fresh

**Team Usage:**
```env
INDEX_URL=https://github.com/your-org/sds-components-mcp/releases/latest/download/index.json
```

---

### Strategy 2: CDN Hosting

1. Build index: `pnpm run build-index`
2. Upload `dist/index.json` to CDN (S3, CloudFront, etc.)
3. Configure:
   ```env
   INDEX_URL=https://cdn.example.com/sds-index/latest.json
   ```

---

### Strategy 3: NPM Package

1. Build and publish as package
2. Import in code (requires modifications)
3. Best for tighter integration

## Cache Behavior

### Local Cache
- **Location**: `CACHE_DIR` or system temp directory
- **Key**: Git commit SHA of repository HEAD
- **Format**: JSON with serialized Maps
- **Invalidation**: Automatic (new commit = new cache key)

### Benefits
- Second startup with same commit: ~instant
- Survives server restarts
- No manual cache clearing needed
- Safe concurrent usage

## Configuration Reference

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `REPO_OWNER` | Yes* | - | GitHub organization/user |
| `REPO_NAME` | Yes* | - | Repository name |
| `REPO_BRANCH` | No | `main` | Branch to index |
| `PACKAGES_PATH` | No | `packages/components,packages/tokens` | Comma-separated paths |
| `INDEX_URL` | No | - | Remote pre-built index URL |
| `CACHE_DIR` | No | System temp | Local cache directory |

\* Not required if `INDEX_URL` is set

### Claude Desktop Configuration

**With Remote Index:**
```json
{
  "mcpServers": {
    "sds-components": {
      "command": "node",
      "args": ["/path/to/dist/index.js"],
      "env": {
        "INDEX_URL": "https://github.com/org/repo/releases/latest/download/index.json"
      }
    }
  }
}
```

**With Local Indexing:**
```json
{
  "mcpServers": {
    "sds-components": {
      "command": "node",
      "args": ["/path/to/dist/index.js"],
      "env": {
        "REPO_OWNER": "your-org",
        "REPO_NAME": "design-system",
        "REPO_BRANCH": "main",
        "PACKAGES_PATH": "packages/components"
      }
    }
  }
}
```

## Performance Comparison

| Mode | First Startup | Second Startup | Network Required | Disk Usage |
|------|---------------|----------------|------------------|------------|
| **Remote Index** | ~2-5s | ~2-5s | Yes | Minimal |
| **Local (cached)** | ~30-60s | ~2-5s | No | Medium |
| **Local (uncached)** | ~30-60s | ~30-60s | No | Medium |

## Troubleshooting

### Remote index fails to load
- Check `INDEX_URL` is accessible
- Verify network connectivity
- Server automatically falls back to local indexing

### Cache not working
- Ensure `CACHE_DIR` is writable
- Check git repository is initialized
- Cache key based on `git rev-parse HEAD`

### Index out of date
- **Remote**: GitHub Actions re-publishes on schedule/push
- **Local**: Delete cache or pull latest changes

## Migration Guide

### From Pure Local → Hybrid

1. Add GitHub Actions workflow (already included)
2. Configure GitHub repository variables
3. Wait for first workflow run
4. Update team `.env` files with `INDEX_URL`

### From Pure Remote → Hybrid

Already compatible! Just set `INDEX_URL` and enjoy the fallback.

## Future Enhancements

- [ ] Index versioning/compatibility checks
- [ ] Compression (gzip) for smaller downloads
- [ ] Incremental updates (delta indexes)
- [ ] Multiple index sources with priority
- [ ] Index signing/verification for security
