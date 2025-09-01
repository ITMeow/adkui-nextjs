/**
 * Legacy Simple Next.js Tools System
 * 
 * This file is preserved from the original adkui_sdk as a reference for migration.
 * It demonstrates the old approach using custom WebSocket protocols and manual registration.
 * 
 * The new ADKUI v2.0.0 approach is much simpler:
 * 
 * OLD WAY (this file):
 * ```typescript
 * import { defineFrontendTool, startToolServer } from './simple-nextjs-tools';
 * 
 * const generateChart = defineFrontendTool({
 *   name: 'generate_chart',
 *   description: 'Generate chart',
 *   parameters: { /* complex schema */ },
 *   handler: async (args) => { /* handler logic */ }
 * });
 * 
 * startToolServer([generateChart]);
 * ```
 * 
 * NEW WAY (use this instead):
 * ```tsx
 * import { useADKUITool } from 'adkui-nextjs';
 * 
 * const generateChart = useADKUITool('generate_chart', {
 *   description: 'Generate chart',
 *   parameters: { /* JSON schema */ },
 *   execute: async (args) => { /* execution logic */ }
 * });
 * ```
 * 
 * Key improvements in the new approach:
 * - Standard MCP protocol instead of custom WebSocket
 * - Automatic registration with React component lifecycle
 * - Type inference from parameter schemas
 * - Zero configuration required
 * - Built-in error handling and recovery
 * - Works seamlessly with ADK's MCPToolset
 * 
 * DO NOT USE THIS FILE FOR NEW PROJECTS.
 * This is kept only for documentation and migration reference.
 */

// Legacy type definitions
export interface LegacyToolParameter {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description?: string;
  enum?: string[];
  required?: boolean;
  default?: any;
}

export interface LegacyToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, LegacyToolParameter>;
  category?: string;
  component_type?: string;
  ui_placement?: 'auto' | 'inline' | 'modal' | 'sidebar';
  requires_auth?: boolean;
  handler: (args: Record<string, any>, context?: LegacyToolContext) => Promise<any> | any;
}

export interface LegacyToolContext {
  session_id: string;
  dialog_id?: string;
  user_id?: string;
  timestamp: string;
  request_id: string;
}

export interface LegacyToolRegistration {
  definition: LegacyToolDefinition;
  handler: Function;
  registered_at: Date;
  call_count: number;
  last_called?: Date;
}

export interface LegacyToolCallEvent {
  type: 'FRONTEND_TOOL_CALL';
  tool_call_id: string;
  tool_name: string;
  arguments: Record<string, any>;
  session_id: string;
  timestamp: string;
  metadata?: {
    description: string;
    component_type?: string;
    ui_placement?: string;
    realtime_update?: boolean;
  };
}

export interface LegacyToolResponse {
  success: boolean;
  tool_name: string;
  call_id: string;
  result?: any;
  error?: string;
  component_type?: string;
  metadata?: Record<string, any>;
}

/**
 * Legacy Frontend Tool Manager
 * 
 * This class implemented the old approach with:
 * - Manual WebSocket connection management
 * - Custom protocol handling
 * - Complex reconnection logic
 * - Manual tool registration
 * 
 * The new approach eliminates all of this complexity.
 */
class LegacySimpleFrontendToolManager {
  private tools: Map<string, LegacyToolRegistration> = new Map();
  private ws: WebSocket | null = null;
  private isConnected = false;
  private reconnectInterval: NodeJS.Timeout | null = null;
  private messageQueue: string[] = [];
  private responseCallbacks: Map<string, (response: any) => void> = new Map();

  constructor(
    private wsEndpoint: string = 'ws://localhost:8002/ws',
    private debug: boolean = false
  ) {
    console.warn('[DEPRECATED] LegacySimpleFrontendToolManager is deprecated. Use useADKUITool from adkui-nextjs instead.');
  }

  register(definition: LegacyToolDefinition): void {
    const registration: LegacyToolRegistration = {
      definition,
      handler: definition.handler,
      registered_at: new Date(),
      call_count: 0
    };

    this.tools.set(definition.name, registration);
    
    if (this.debug) {
      console.log(`[LEGACY] Registered tool: ${definition.name}`);
    }

    if (this.isConnected) {
      this.announceToolToBackend(definition);
    }
  }

  async start(sessionId?: string): Promise<void> {
    const session = sessionId || `frontend_session_${Date.now()}`;
    
    console.warn('[DEPRECATED] Legacy tool server starting. Consider migrating to useADKUITool.');
    
    if (this.debug) {
      console.log(`[LEGACY] Starting tool server with session: ${session}`);
    }

    await this.connectWebSocket(session);
    this.announceAllTools();
  }

  stop(): void {
    if (this.ws) {
      this.ws.close();
    }
    if (this.reconnectInterval) {
      clearInterval(this.reconnectInterval);
    }
    if (this.debug) {
      console.log('[LEGACY] Tool server stopped');
    }
  }

  private async connectWebSocket(sessionId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const url = new URL(this.wsEndpoint);
        url.searchParams.set('session', sessionId);
        url.searchParams.set('frontend_tools', 'true');

        this.ws = new WebSocket(url.toString());

        this.ws.onopen = () => {
          this.isConnected = true;
          if (this.debug) {
            console.log('[LEGACY] WebSocket connection established');
          }

          while (this.messageQueue.length > 0) {
            const message = this.messageQueue.shift();
            if (message && this.ws) {
              this.ws.send(message);
            }
          }

          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onclose = () => {
          this.isConnected = false;
          if (this.debug) {
            console.log('[LEGACY] WebSocket connection closed');
          }

          this.reconnectInterval = setTimeout(() => {
            this.connectWebSocket(sessionId);
          }, 5000);
        };

        this.ws.onerror = (error) => {
          console.error('[LEGACY] WebSocket error:', error);
          reject(error);
        };

      } catch (error) {
        reject(error);
      }
    });
  }

  private async handleMessage(data: string): Promise<void> {
    try {
      const message = JSON.parse(data);

      if (this.debug) {
        console.log('[LEGACY] Received message:', message);
      }

      if (message.type === 'FRONTEND_TOOL_CALL') {
        await this.handleToolCall(message as LegacyToolCallEvent);
      }
      else if (message.jsonrpc === '2.0' && message.method === 'tools/call') {
        await this.handleMCPToolCall(message);
      }
      else if (message.id && this.responseCallbacks.has(message.id)) {
        const callback = this.responseCallbacks.get(message.id);
        if (callback) {
          callback(message);
          this.responseCallbacks.delete(message.id);
        }
      }

    } catch (error) {
      console.error('[LEGACY] Message handling error:', error);
    }
  }

  private async handleToolCall(event: LegacyToolCallEvent): Promise<void> {
    const { tool_name, arguments: args, tool_call_id, session_id } = event;
    
    const registration = this.tools.get(tool_name);
    if (!registration) {
      this.sendToolResponse({
        success: false,
        tool_name,
        call_id: tool_call_id,
        error: `Tool '${tool_name}' not found`
      });
      return;
    }

    try {
      const context: LegacyToolContext = {
        session_id,
        request_id: tool_call_id,
        timestamp: new Date().toISOString(),
        dialog_id: args.dialog_id || args.dialogId,
        user_id: args.user_id || args.userId
      };

      const startTime = Date.now();
      const result = await registration.handler(args, context);
      const executionTime = Date.now() - startTime;

      registration.call_count++;
      registration.last_called = new Date();

      this.sendToolResponse({
        success: true,
        tool_name,
        call_id: tool_call_id,
        result,
        component_type: registration.definition.component_type,
        metadata: {
          execution_time_ms: executionTime,
          ui_placement: registration.definition.ui_placement,
          handler_type: typeof result
        }
      });

      if (this.debug) {
        console.log(`[LEGACY] Tool call successful: ${tool_name} (${executionTime}ms)`);
      }

    } catch (error) {
      console.error(`[LEGACY] Tool call failed: ${tool_name}`, error);
      
      this.sendToolResponse({
        success: false,
        tool_name,
        call_id: tool_call_id,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }

  private async handleMCPToolCall(request: any): Promise<void> {
    const { id, params } = request;
    const { name: tool_name, arguments: args } = params;

    const event: LegacyToolCallEvent = {
      type: 'FRONTEND_TOOL_CALL',
      tool_call_id: id,
      tool_name,
      arguments: args,
      session_id: args.session_id || 'mcp_session',
      timestamp: new Date().toISOString()
    };

    await this.handleToolCall(event);
  }

  private sendToolResponse(response: LegacyToolResponse): void {
    this.sendMessage({
      type: 'FRONTEND_TOOL_RESPONSE',
      ...response,
      timestamp: new Date().toISOString()
    });
  }

  private announceToolToBackend(definition: LegacyToolDefinition): void {
    this.sendMessage({
      type: 'FRONTEND_TOOL_REGISTER',
      tool: {
        name: definition.name,
        description: definition.description,
        parameters: definition.parameters,
        category: definition.category || 'general',
        component_type: definition.component_type,
        ui_placement: definition.ui_placement || 'auto',
        requires_auth: definition.requires_auth || false,
        mcp_compatible: true,
        registered_at: new Date().toISOString()
      }
    });
  }

  private announceAllTools(): void {
    for (const [name, registration] of this.tools) {
      this.announceToolToBackend(registration.definition);
    }

    if (this.debug && this.tools.size > 0) {
      console.log(`[LEGACY] Announced ${this.tools.size} tools to backend`);
    }
  }

  private sendMessage(message: any): void {
    const messageStr = JSON.stringify(message);
    
    if (this.ws && this.isConnected) {
      this.ws.send(messageStr);
    } else {
      this.messageQueue.push(messageStr);
    }
  }

  getStats(): Record<string, any> {
    const stats: Record<string, any> = {};
    
    for (const [name, registration] of this.tools) {
      stats[name] = {
        call_count: registration.call_count,
        last_called: registration.last_called,
        registered_at: registration.registered_at
      };
    }

    return {
      total_tools: this.tools.size,
      is_connected: this.isConnected,
      tools: stats
    };
  }
}

// Global tool manager instance (legacy)
const legacyGlobalToolManager = new LegacySimpleFrontendToolManager();

/**
 * @deprecated Use useADKUITool from 'adkui-nextjs' instead
 */
export function defineFrontendTool(definition: LegacyToolDefinition): LegacyToolDefinition {
  console.warn('[DEPRECATED] defineFrontendTool is deprecated. Use useADKUITool from adkui-nextjs instead.');
  legacyGlobalToolManager.register(definition);
  return definition;
}

/**
 * @deprecated Use ADKUIProvider from 'adkui-nextjs' instead
 */
export async function startToolServer(
  tools?: LegacyToolDefinition[], 
  options?: {
    sessionId?: string;
    wsEndpoint?: string;
    debug?: boolean;
  }
): Promise<void> {
  console.warn('[DEPRECATED] startToolServer is deprecated. Use ADKUIProvider from adkui-nextjs instead.');
  
  if (tools) {
    tools.forEach(tool => legacyGlobalToolManager.register(tool));
  }

  if (options?.wsEndpoint) {
    (legacyGlobalToolManager as any).wsEndpoint = options.wsEndpoint;
  }
  if (options?.debug !== undefined) {
    (legacyGlobalToolManager as any).debug = options.debug;
  }

  await legacyGlobalToolManager.start(options?.sessionId);
}

/**
 * @deprecated No longer needed with useADKUITool
 */
export function stopToolServer(): void {
  console.warn('[DEPRECATED] stopToolServer is deprecated. Tools automatically unregister with component unmount.');
  legacyGlobalToolManager.stop();
}

/**
 * @deprecated Use useADKUIStats from 'adkui-nextjs' instead
 */
export function getToolStats(): Record<string, any> {
  console.warn('[DEPRECATED] getToolStats is deprecated. Use useADKUIStats from adkui-nextjs instead.');
  return legacyGlobalToolManager.getStats();
}

/**
 * @deprecated Use useADKUITool and useADKUIStats instead
 */
export function useToolSystem(options?: { autoStart?: boolean; sessionId?: string }) {
  console.error('[DEPRECATED] useToolSystem is deprecated and requires React. Use useADKUITool and useADKUIStats from adkui-nextjs instead.');
  
  // Return mock implementation since we can't import React here
  return {
    isConnected: false,
    stats: {},
    defineTool: defineFrontendTool,
    startServer: startToolServer,
    stopServer: stopToolServer
  };
}

// Legacy convenience functions
export const createChartTool = (handler: (args: any, ctx?: LegacyToolContext) => any) => {
  console.warn('[DEPRECATED] createChartTool is deprecated. Define chart tools directly with useADKUITool.');
  return defineFrontendTool({
    name: 'generate_chart',
    description: 'Generate data visualization chart',
    category: 'visualization',
    component_type: 'chart',
    parameters: {
      chart_type: { type: 'string', description: 'Chart type (bar, line, pie, scatter, area)' },
      data: { type: 'array', description: 'Chart data array' },
      title: { type: 'string', description: 'Chart title' },
      options: { type: 'object', description: 'Chart configuration options' }
    },
    handler
  });
};

export const createTableTool = (handler: (args: any, ctx?: LegacyToolContext) => any) => {
  console.warn('[DEPRECATED] createTableTool is deprecated. Define table tools directly with useADKUITool.');
  return defineFrontendTool({
    name: 'create_data_table',
    description: 'Create data table component',
    category: 'data',
    component_type: 'data_table',
    parameters: {
      table_name: { type: 'string', description: 'Table name' },
      columns: { type: 'array', description: 'Table column definitions' },
      data: { type: 'array', description: 'Table data' },
      options: { type: 'object', description: 'Table configuration options' }
    },
    handler
  });
};

export const createNotificationTool = (handler: (args: any, ctx?: LegacyToolContext) => any) => {
  console.warn('[DEPRECATED] createNotificationTool is deprecated. Define notification tools directly with useADKUITool.');
  return defineFrontendTool({
    name: 'send_notification',
    description: 'Send user interface notification',
    category: 'ui',
    component_type: 'notification',
    parameters: {
      message: { type: 'string', description: 'Notification content' },
      type: { type: 'string', description: 'Notification type (info, success, warning, error)' },
      duration: { type: 'number', description: 'Display duration (milliseconds)' }
    },
    handler
  });
};

// Legacy default export
export default {
  defineFrontendTool,
  startToolServer,
  stopToolServer,
  getToolStats,
  useToolSystem,
  createChartTool,
  createTableTool,
  createNotificationTool
};

// Migration guide
export const MIGRATION_GUIDE = `
Legacy to ADKUI v2.0.0 Migration Guide
=====================================

The legacy simple_nextjs_tools.ts used complex WebSocket management and manual registration.
The new ADKUI SDK provides a much simpler React hook-based approach.

BEFORE (Legacy - Don't use):
---------------------------
import { defineFrontendTool, startToolServer } from './simple-nextjs-tools';

const generateChart = defineFrontendTool({
  name: 'generate_chart',
  description: 'Generate chart',
  parameters: {
    chart_type: { type: 'string', description: 'Chart type' },
    data: { type: 'array', description: 'Chart data' }
  },
  handler: async ({ chart_type, data }) => {
    // Chart generation logic
    return createChart(chart_type, data);
  }
});

startToolServer([generateChart]);

AFTER (New approach - Use this):
--------------------------------
import { useADKUITool } from 'adkui-nextjs';

function ChartComponent() {
  const [chart, setChart] = useState(null);

  const generateChart = useADKUITool('generate_chart', {
    description: 'Generate chart',
    parameters: {
      type: 'object',
      properties: {
        chart_type: { type: 'string', description: 'Chart type' },
        data: { type: 'array', description: 'Chart data' }
      },
      required: ['chart_type', 'data']
    },
    execute: async ({ chart_type, data }) => {
      const chartData = createChart(chart_type, data);
      setChart(chartData);
      return chartData;
    }
  });

  return chart && <ChartDisplay data={chart} />;
}

Key Benefits of New Approach:
----------------------------
1. No manual server management
2. Automatic registration/unregistration
3. Standard MCP protocol
4. Type inference from schemas
5. Better error handling
6. React lifecycle integration
7. Zero configuration required

Setup Steps:
-----------
1. Install: npm install adkui-nextjs
2. Start MCP server: adkui --port 8000
3. Wrap app with ADKUIProvider
4. Use useADKUITool hooks in components
5. Create ADK agent with MCPToolset

That's it! The new system handles everything else automatically.
`;

console.log(MIGRATION_GUIDE);