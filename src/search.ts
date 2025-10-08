import type {
  IndexedData,
  SearchResult,
  SearchFilter,
  ComponentMetadata,
  DesignToken,
} from "./types.js";

export class SearchEngine {
  constructor(private indexedData: IndexedData) {}

  search(query: string, filter?: SearchFilter): SearchResult[] {
    const results: SearchResult[] = [];
    const queryLower = query.toLowerCase();

    // Search components
    if (!filter || filter.type === "all" || filter.type === "name" || filter.type === "functionality") {
      for (const [name, component] of this.indexedData.components) {
        const relevance = this.calculateComponentRelevance(component, queryLower, filter);
        if (relevance > 0) {
          results.push({
            type: "component",
            name,
            path: component.filePath,
            relevance,
            data: component,
          });
        }
      }
    }

    // Search tokens
    if (!filter || filter.type === "all") {
      for (const [key, token] of this.indexedData.tokens) {
        const relevance = this.calculateTokenRelevance(token, queryLower);
        if (relevance > 0) {
          results.push({
            type: "token",
            name: token.name,
            path: key,
            relevance,
            data: token,
          });
        }
      }
    }

    // Sort by relevance
    results.sort((a, b) => b.relevance - a.relevance);

    return results;
  }

  private calculateComponentRelevance(
    component: ComponentMetadata,
    query: string,
    filter?: SearchFilter
  ): number {
    let relevance = 0;

    // Name match (highest priority)
    if (component.name.toLowerCase().includes(query)) {
      relevance += 100;
    }

    // Exact name match
    if (component.name.toLowerCase() === query) {
      relevance += 200;
    }

    // Description match
    if (component.description.toLowerCase().includes(query)) {
      relevance += 50;
    }

    // Tag match
    if (component.tags.some((tag) => tag.toLowerCase().includes(query))) {
      relevance += 75;
    }

    // Props match (if filtering by props)
    if (!filter || filter.type === "props" || filter.type === "all") {
      for (const prop of component.props) {
        if (prop.name.toLowerCase().includes(query)) {
          relevance += 40;
        }
        if (prop.type.toLowerCase().includes(query)) {
          relevance += 20;
        }
      }
    }

    // Category filter
    if (filter?.category && component.category !== filter.category) {
      return 0;
    }

    // Tags filter
    if (filter?.tags && filter.tags.length > 0) {
      const hasMatchingTag = filter.tags.some((tag) =>
        component.tags.includes(tag)
      );
      if (!hasMatchingTag) {
        return 0;
      }
    }

    return relevance;
  }

  private calculateTokenRelevance(token: DesignToken, query: string): number {
    let relevance = 0;

    // Name match
    if (token.name.toLowerCase().includes(query)) {
      relevance += 100;
    }

    // Exact name match
    if (token.name.toLowerCase() === query) {
      relevance += 200;
    }

    // Value match
    if (token.value.toLowerCase().includes(query)) {
      relevance += 30;
    }

    // Category match
    if (token.category.toLowerCase().includes(query)) {
      relevance += 40;
    }

    // Type match
    if (token.type.toLowerCase().includes(query)) {
      relevance += 50;
    }

    return relevance;
  }

  findSimilarComponents(requirements: string, componentType?: string): ComponentMetadata[] {
    const requirementsLower = requirements.toLowerCase();
    const results: Array<{ component: ComponentMetadata; score: number }> = [];

    for (const [_, component] of this.indexedData.components) {
      let score = 0;

      // Match against requirements
      if (component.description.toLowerCase().includes(requirementsLower)) {
        score += 50;
      }

      // Match component type/category
      if (componentType) {
        if (component.category.toLowerCase().includes(componentType.toLowerCase())) {
          score += 100;
        }
        if (component.name.toLowerCase().includes(componentType.toLowerCase())) {
          score += 75;
        }
      }

      // Check tags
      const keywords = requirementsLower.split(" ");
      for (const keyword of keywords) {
        if (component.tags.some((tag) => tag.toLowerCase().includes(keyword))) {
          score += 25;
        }
      }

      if (score > 0) {
        results.push({ component, score });
      }
    }

    // Sort by score and return top matches
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, 10).map((r) => r.component);
  }

  getComponentByName(name: string): ComponentMetadata | undefined {
    return this.indexedData.components.get(name);
  }

  getAllComponents(): ComponentMetadata[] {
    return Array.from(this.indexedData.components.values());
  }

  getAllTokens(): DesignToken[] {
    return Array.from(this.indexedData.tokens.values());
  }
}
