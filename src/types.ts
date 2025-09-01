/**
 * Type definitions for ADKUI Next.js SDK
 */

// JSON Schema type for tool parameters
export type JSONSchemaType = 'string' | 'number' | 'boolean' | 'object' | 'array' | 'null';

export interface JSONSchemaProperty {
  type: JSONSchemaType;
  description?: string;
  enum?: any[];
  items?: JSONSchemaProperty;
  properties?: Record<string, JSONSchemaProperty>;
  required?: string[];
  default?: any;
  examples?: any[];
}

export interface JSONSchema {
  type: 'object';
  properties: Record<string, JSONSchemaProperty>;
  required?: string[];
  additionalProperties?: boolean;
}

// Tool definition types
export interface ToolDefinition {
  /** Unique tool name */
  name: string;
  /** Human-readable description */
  description: string;
  /** JSON schema for tool parameters */
  parameters: JSONSchema;
  /** Optional UI component type */
  uiComponent?: string;
  /** Optional tool category */
  category?: string;
}

// Tool execution types
export interface ToolExecutionContext {
  /** Tool name */
  name: string;
  /** Tool arguments */
  arguments: Record<string, any>;
  /** Execution timestamp */
  timestamp: Date;
  /** Request ID for tracking */
  requestId: string;
}

export interface ToolExecutionResult {
  /** Whether execution succeeded */
  success: boolean;
  /** Result data */
  result?: any;
  /** Error message if failed */
  error?: string;
  /** Whether UI was updated */
  uiUpdated?: boolean;
  /** Additional metadata */
  metadata?: Record<string, any>;
}

// Tool callback function type
export type ToolCallback<TArgs = any, TResult = any> = (
  args: TArgs,
  context?: ToolExecutionContext
) => Promise<TResult> | TResult;

// Hook configuration
export interface UseADKUIToolOptions<TArgs = any, TResult = any> {
  /** Tool description for the AI */
  description: string;
  /** JSON schema for parameters */
  parameters: JSONSchema;
  /** Tool execution function (for custom tools) */
  execute?: ToolCallback<TArgs, TResult>;
  /** Built-in tool type (for built-in tools) */
  toolType?: string;
  /** Optional UI component type */
  uiComponent?: string;
  /** Optional category */
  category?: string;
  /** Whether to auto-register on mount */
  autoRegister?: boolean;
  /** Registration dependencies */
  deps?: any[];
  /** Debug mode */
  debug?: boolean;
}

// Internal tool with executor (internal use only)
export interface InternalTool<TArgs = any, TResult = any> {
  /** Unique tool name */
  name: string;
  /** Human-readable description */
  description: string;
  /** JSON schema for tool parameters */
  parameters: JSONSchema;
  /** Tool execution function */
  execute: ToolCallback<TArgs, TResult>;
  /** Optional UI component type */
  uiComponent?: string;
  /** Optional tool category */
  category?: string;
}

// Server configuration
export interface ADKUIServerConfig {
  /** ADKUI MCP server URL */
  mcpServer?: string;
  /** Whether to auto-register tools */
  autoRegister?: boolean;
  /** Registration endpoint path */
  registrationEndpoint?: string;
  /** Tool execution endpoint path */  
  executionEndpoint?: string;
  /** Debug mode */
  debug?: boolean;
}

// Registration request/response
export interface RegistrationRequest {
  tools: Array<{
    name: string;
    description: string;
    inputSchema: JSONSchema;
    callback_url: string;
    ui_component?: string;
    category?: string;
  }>;
  client_info?: {
    name: string;
    version: string;
    url: string;
  };
}

export interface RegistrationResponse {
  success: boolean;
  registered_tools: string[];
  total_tools: number;
  message: string;
}

// Tool execution request/response (from MCP server to frontend)
export interface ToolExecutionRequest {
  name: string;
  arguments: Record<string, any>;
}

export interface ToolExecutionResponse {
  success: boolean;
  result?: any;
  error?: string;
  ui_updated?: boolean;
  metadata?: Record<string, any>;
}

// Internal tool registry
export interface RegisteredTool {
  definition: ToolDefinition;
  callback: ToolCallback;
  callbackUrl: string;
  registeredAt: Date;
  lastExecuted?: Date;
  executionCount: number;
}

// Provider context
export interface ADKUIContextValue {
  /** Whether ADKUI is initialized */
  initialized: boolean;
  /** Server configuration */
  config: ADKUIServerConfig;
  /** Registered tools */
  tools: Map<string, RegisteredTool>;
  /** Register a tool */
  registerTool: (name: string, options: UseADKUIToolOptions) => Promise<boolean>;
  /** Unregister a tool */
  unregisterTool: (name: string) => Promise<boolean>;
  /** Execute a tool */
  executeTool: (name: string, args: any) => Promise<ToolExecutionResult>;
  /** Get tool statistics */
  getStats: () => {
    totalTools: number;
    registeredTools: string[];
    serverUrl: string;
    initialized: boolean;
  };
}

// Error types
export class ADKUIError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ADKUIError';
  }
}

export class ToolRegistrationError extends ADKUIError {
  constructor(toolName: string, message: string, details?: any) {
    super(`Tool registration failed: ${toolName} - ${message}`, 'TOOL_REGISTRATION_ERROR', details);
  }
}

export class ToolExecutionError extends ADKUIError {
  constructor(toolName: string, message: string, details?: any) {
    super(`Tool execution failed: ${toolName} - ${message}`, 'TOOL_EXECUTION_ERROR', details);
  }
}

// Utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type ToolNames<T extends Record<string, UseADKUIToolOptions>> = keyof T;

// Re-export common types for convenience
export type { ReactNode } from 'react';