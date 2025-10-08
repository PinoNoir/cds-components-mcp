// Configuration types
export interface RepoConfig {
  owner: string;
  repo: string;
  localPath: string;
  packagesPath?: string[]; // e.g., ['packages/components', 'packages/tokens']
  branch?: string;
}

// Component metadata types
export interface PropDefinition {
  name: string;
  type: string;
  required: boolean;
  defaultValue?: string;
  description?: string;
}

export interface CodeExample {
  title: string;
  code: string;
  language: string;
  description?: string;
}

export interface ComponentMetadata {
  name: string;
  path: string;
  filePath: string;
  description: string;
  props: PropDefinition[];
  examples: CodeExample[];
  category: string;
  tags: string[];
  dependencies: string[];
  exports: string[];
  storyPath?: string;
  docsPath?: string;
}

// Story/Storybook types
export interface StoryMetadata {
  componentName: string;
  filePath: string;
  stories: StoryDefinition[];
  args?: Record<string, unknown>;
  argTypes?: Record<string, ArgType>;
}

export interface StoryDefinition {
  name: string;
  args?: Record<string, unknown>;
  code: string;
}

export interface ArgType {
  description?: string;
  type?: string;
  control?: string;
  options?: unknown[];
  defaultValue?: unknown;
}

// Design tokens types
export interface DesignToken {
  name: string;
  value: string;
  type: 'color' | 'spacing' | 'typography' | 'border' | 'shadow' | 'other';
  category: string;
  path: string[];
  description?: string;
}

export interface TokenCollection {
  filePath: string;
  tokens: DesignToken[];
}

// Parsed file types
export interface ParsedComponent {
  metadata: ComponentMetadata;
  stories?: StoryMetadata;
  docs?: string;
}

// Index/Search types
export interface IndexedData {
  components: Map<string, ComponentMetadata>;
  stories: Map<string, StoryMetadata>;
  tokens: Map<string, DesignToken>;
  lastUpdated: Date;
}

export interface SearchFilter {
  type?: 'name' | 'props' | 'functionality' | 'all';
  category?: string;
  tags?: string[];
}

export interface SearchResult {
  type: 'component' | 'token' | 'example';
  name: string;
  path: string;
  relevance: number;
  data: ComponentMetadata | DesignToken;
}
