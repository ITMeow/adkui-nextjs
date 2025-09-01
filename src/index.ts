/**
 * ADKUI Next.js SDK
 * 
 * The simplest way to add AI tool integration to your Next.js app!
 * 
 * Just wrap your app with ADKUIProvider and use hooks to define tools.
 * ADK agents can then call these tools through the MCP protocol.
 */

// === SIMPLE API (Recommended for most users) ===

// Simple provider and hooks - this is all most users need!
export { 
  ADKUIProvider, 
  useADKUITool, 
  useADKUIStats 
} from './context/SimpleADKUIProvider';

// Built-in tools and helpers
export {
  createBuiltInTool,
  CommonTools,
  BuiltInToolSchemas,
  BuiltInToolDescriptions,
  type BuiltInToolType,
  type WeatherToolArgs,
  type TestToolArgs, 
  type AddTaskArgs,
  type CompleteTaskArgs,
  type ListTasksArgs
} from './tools';

// === ADVANCED API (For advanced users) ===

// Advanced hooks with more features
export { 
  useADKUITools, 
  useConditionalTool, 
  useToolSchema 
} from './hooks/useADKUITool';

// Tool call event hooks for real-time UI updates
export {
  useToolCallEvents,
  useToolCallEvent,
  type ToolCallEvent,
  type ToolCallEventHandlers
} from './hooks/useToolCallEvents';

export { 
  useADKUI, 
  useADKUIInitialized,
  useADKUITools as useRegisteredTools 
} from './hooks/useADKUI';

// Advanced provider with full configuration
export { ADKUIProvider as AdvancedADKUIProvider, withADKUI } from './context/ADKUIProvider';

// Type exports
export type {
  // Core types
  ToolDefinition,
  ToolExecutionContext,
  ToolExecutionResult,
  ToolCallback,
  UseADKUIToolOptions,
  
  // Configuration types
  ADKUIServerConfig,
  ADKUIContextValue,
  
  // Schema types
  JSONSchema,
  JSONSchemaProperty,
  JSONSchemaType,
  
  // Registry types
  RegisteredTool,
  
  // Request/response types
  RegistrationRequest,
  RegistrationResponse,
  ToolExecutionRequest,
  ToolExecutionResponse,
  
  // Error types
  ADKUIError,
  ToolRegistrationError,
  ToolExecutionError,
  
  // Utility types
  DeepPartial,
  ToolNames
} from './types';

// Version export
export const version = '2.0.0';

// Import for default export to avoid TypeScript shorthand property issues
import { ADKUIProvider as _ADKUIProvider, useADKUITool as _useADKUITool, useADKUIStats as _useADKUIStats } from './context/SimpleADKUIProvider';
import { CommonTools as _CommonTools } from './tools';

// Default export for convenience
export default {
  ADKUIProvider: _ADKUIProvider,
  useADKUITool: _useADKUITool,
  useADKUIStats: _useADKUIStats,
  CommonTools: _CommonTools,
  version
};