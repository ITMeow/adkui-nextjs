/**
 * ADKUI Next.js Server Components
 * 
 * These are server-side utilities for Next.js API routes and MCP integration
 */

// New MCP handler exports (primary)
export { 
  handleMCPRequest, 
  handleHealthCheck,
  registerTool, 
  getServerStatus 
} from './mcp-handler';

export { 
  createADKUIHandler,
  GET,
  POST 
} from './api-route';

export { 
  createToolEventsHandler,
  broadcastToolCallEvent,
  getSSEStatus 
} from './events-handler';

// Legacy exports (for backward compatibility)
export { withADKUI, createToolHandler, createAppRouteHandler } from './withADKUI';

// Re-export types needed for server-side usage
export type { ADKUIServerConfig } from '../types';